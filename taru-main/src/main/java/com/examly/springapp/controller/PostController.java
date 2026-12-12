package com.examly.springapp.controller;

import com.examly.springapp.dto.PostRequest;
import com.examly.springapp.entity.Community;
import com.examly.springapp.entity.Post;
import com.examly.springapp.exception.UnauthorisedAccessException;
import com.examly.springapp.security.UserPrincipal;
import com.examly.springapp.service.CommunityService;
import com.examly.springapp.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Content:
 * POST /api/posts
 * GET  /api/feed
 * PUT  /api/posts/{id}/like
 * POST /api/posts/{id}/report
 */
@RestController
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;
    private final CommunityService communityService;

    @PostMapping("/api/posts")
    public ResponseEntity<Post> create(@Valid @RequestBody PostRequest request,
                                        @AuthenticationPrincipal UserPrincipal principal) {
        Post created = postService.createPost(request, principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/api/feed")
    public List<Post> feed() {
        return postService.getFeed();
    }

    @GetMapping("/api/posts/community/{communityId}")
    public List<Post> byCommunity(@PathVariable Long communityId, @AuthenticationPrincipal UserPrincipal principal) {
        Community community = communityService.getById(communityId);
        if (community.isPrivate() && principal == null) {
            throw new UnauthorisedAccessException("Please sign in to view posts in this private community");
        }
        return postService.getByCommunity(communityId);
    }

    @PutMapping("/api/posts/{id}/like")
    public Post like(@PathVariable Long id) {
        return postService.likePost(id);
    }

    @PostMapping("/api/posts/{id}/report")
    public Post report(@PathVariable Long id) {
        return postService.reportPost(id);
    }

    @PreAuthorize("hasAnyRole('MODERATOR','COMMUNITY_MANAGER','ADMIN')")
    @GetMapping("/api/posts/flagged")
    public List<Post> flagged() {
        return postService.getFlaggedPosts();
    }

    @PreAuthorize("hasAnyRole('MODERATOR','COMMUNITY_MANAGER','ADMIN')")
    @PutMapping("/api/posts/{id}/clear-flag")
    public Post clearFlag(@PathVariable Long id) {
        return postService.clearFlag(id);
    }

    @DeleteMapping("/api/posts/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        boolean isModOrAdmin = principal.getRole().equals("MODERATOR")
                || principal.getRole().equals("ADMIN")
                || principal.getRole().equals("COMMUNITY_MANAGER");
        postService.deletePost(id, principal.getId(), isModOrAdmin);
        return ResponseEntity.ok().body(Map.of("message", "Post deleted"));
    }
}
