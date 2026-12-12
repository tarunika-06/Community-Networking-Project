package com.examly.springapp.service;

import com.examly.springapp.dto.CommunityRequest;
import com.examly.springapp.entity.Community;
import com.examly.springapp.entity.enums.CommunityStatus;
import com.examly.springapp.exception.ResourceNotFoundException;
import com.examly.springapp.exception.UnauthorisedAccessException;
import com.examly.springapp.repository.CommunityRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Community creation and member management.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CommunityService {

    private final CommunityRepository communityRepository;

    @Transactional
    public Community createCommunity(CommunityRequest request, Long managerId) {
        Community community = Community.builder()
                .name(request.getName())
                .description(request.getDescription())
                .managerId(managerId)
                .memberCount(1)
                .isPrivate(request.isPrivate())
                .status(CommunityStatus.ACTIVE)
                .build();
        Community saved = communityRepository.save(community);
        log.info("Community created: id={}, name={}, manager={}", saved.getId(), saved.getName(), managerId);
        return saved;
    }

    public List<Community> discoverPublicCommunities() {
        return communityRepository.findByIsPrivateFalse();
    }

    public List<Community> getAll() {
        return communityRepository.findAll();
    }

    public Community getById(Long id) {
        return communityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Community not found with id: " + id));
    }

    @Transactional
    public Community joinCommunity(Long id) {
        Community community = getById(id);
        community.setMemberCount(community.getMemberCount() + 1);
        return communityRepository.save(community);
    }

    @Transactional
    public Community updateCommunity(Long id, CommunityRequest request, Long requesterId, boolean isAdmin) {
        Community community = getById(id);
        if (!isAdmin && !community.getManagerId().equals(requesterId)) {
            throw new UnauthorisedAccessException("You are not authorised to modify this community");
        }
        community.setName(request.getName());
        community.setDescription(request.getDescription());
        community.setPrivate(request.isPrivate());
        return communityRepository.save(community);
    }

    @Transactional
    public void archiveCommunity(Long id, Long requesterId, boolean isAdmin) {
        Community community = getById(id);
        if (!isAdmin && !community.getManagerId().equals(requesterId)) {
            throw new UnauthorisedAccessException("You are not authorised to archive this community");
        }
        community.setStatus(CommunityStatus.ARCHIVED);
        communityRepository.save(community);
    }
}
