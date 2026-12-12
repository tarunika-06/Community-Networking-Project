package com.examly.springapp.repository;

import com.examly.springapp.entity.Community;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommunityRepository extends JpaRepository<Community, Long> {
    List<Community> findByManagerId(Long managerId);
    List<Community> findByIsPrivateFalse();
    List<Community> findByNameContainingIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);
}
