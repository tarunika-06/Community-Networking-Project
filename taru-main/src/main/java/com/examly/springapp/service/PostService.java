package com.examly.springapp.service;

import com.examly.springapp.dto.PostRequest;
import com.examly.springapp.entity.Community;
import com.examly.springapp.entity.Post;
import com.examly.springapp.exception.ResourceNotFoundException;
import com.examly.springapp.exception.UnauthorisedAccessException;
import com.examly.springapp.repository.CommunityRepository;
import com.examly.springapp.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Content feed: posts, polls, articles + content moderation tools.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final CommunityRepository communityRepository;

    @Transactional
    public Post createPost(PostRequest request, Long authorId) {
        Post post = Post.builder()
                .authorId(authorId)
                .communityId(request.getCommunityId())
                .content(request.getContent())
                .postType(request.getPostType())
                .likeCount(0)
                .commentCount(0)
                .isFlagged(false)
                .build();
        Post saved = postRepository.save(post);
        log.info("Post created: id={}, author={}", saved.getId(), authorId);
        return saved;
    }

    public List<Post> getFeed() {
        // The global feed (a public endpoint) surfaces posts from public communities
        // and standalone posts only. Content inside private communities stays within
        // the community, so it is never leaked to guests through /api/feed.
        Set<Long> privateCommunityIds = communityRepository.findAll().stream()
                .filter(Community::isPrivate)
                .map(Community::getId)
                .collect(Collectors.toSet());
        return postRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(p -> p.getCommunityId() == null || !privateCommunityIds.contains(p.getCommunityId()))
                .toList();
    }

    public List<Post> getByCommunity(Long communityId) {
        return postRepository.findByCommunityIdOrderByCreatedAtDesc(communityId);
    }

    public Post getById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with id: " + id));
    }

    @Transactional
    public Post likePost(Long id) {
        Post post = getById(id);
        post.setLikeCount(post.getLikeCount() + 1);
        return postRepository.save(post);
    }

    @Transactional
    public Post reportPost(Long id) {
        Post post = getById(id);
        post.setFlagged(true);
        log.info("Post flagged for moderation review: id={}", id);
        return postRepository.save(post);
    }

    public List<Post> getFlaggedPosts() {
        return postRepository.findByIsFlaggedTrue();
    }

    @Transactional
    public void deletePost(Long id, Long requesterId, boolean isModeratorOrAdmin) {
        Post post = getById(id);
        if (!isModeratorOrAdmin && !post.getAuthorId().equals(requesterId)) {
            throw new UnauthorisedAccessException("You are not authorised to delete this post");
        }
        postRepository.deleteById(id);
    }

    @Transactional
    public Post clearFlag(Long id) {
        Post post = getById(id);
        post.setFlagged(false);
        return postRepository.save(post);
    }
}
