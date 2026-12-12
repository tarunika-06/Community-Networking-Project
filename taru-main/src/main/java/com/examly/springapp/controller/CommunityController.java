package com.examly.springapp.controller;

import com.examly.springapp.dto.CommunityRequest;
import com.examly.springapp.entity.Community;
import com.examly.springapp.exception.UnauthorisedAccessException;
import com.examly.springapp.security.UserPrincipal;
import com.examly.springapp.service.CommunityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * POST /api/communities
 * GET  /api/communities/discover
 * PUT  /api/communities/{id}/join
 */
@RestController
@RequestMapping("/api/communities")
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityService communityService;

    @PostMapping
    public ResponseEntity<Community> create(@Valid @RequestBody CommunityRequest request,
                                             @AuthenticationPrincipal UserPrincipal principal) {
        Community created = communityService.createCommunity(request, principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/discover")
    public List<Community> discover() {
        return communityService.discoverPublicCommunities();
    }

    @GetMapping
    public List<Community> getAll() {
        return communityService.getAll();
    }

    @GetMapping("/{id}")
    public Community getById(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        Community community = communityService.getById(id);
        if (community.isPrivate() && principal == null) {
            throw new UnauthorisedAccessException("Please sign in to view this private community");
        }
        return community;
    }

    @PutMapping("/{id}/join")
    public Community join(@PathVariable Long id) {
        return communityService.joinCommunity(id);
    }

    @PutMapping("/{id}")
    public Community update(@PathVariable Long id, @Valid @RequestBody CommunityRequest request,
                             @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getRole().equals("ADMIN");
        return communityService.updateCommunity(id, request, principal.getId(), isAdmin);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> archive(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getRole().equals("ADMIN");
        communityService.archiveCommunity(id, principal.getId(), isAdmin);
        return ResponseEntity.ok().body(java.util.Map.of("message", "Community archived"));
    }
}
