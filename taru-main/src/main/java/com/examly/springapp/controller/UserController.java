package com.examly.springapp.controller;

import com.examly.springapp.dto.MemberSummary;
import com.examly.springapp.dto.UpdateProfileRequest;
import com.examly.springapp.entity.User;
import com.examly.springapp.exception.ResourceNotFoundException;
import com.examly.springapp.repository.UserRepository;
import com.examly.springapp.security.UserPrincipal;
import com.examly.springapp.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Members:
 * GET /api/members/{id}
 * GET /api/users/profile
 */
@RestController
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final AuthService authService;

    @GetMapping("/api/users/profile")
    public User getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @PutMapping("/api/users/profile")
    public User updateProfile(@Valid @RequestBody UpdateProfileRequest request,
                              @AuthenticationPrincipal UserPrincipal principal) {
        return authService.updateProfile(principal.getId(), request);
    }

    @GetMapping("/api/members")
    public java.util.List<MemberSummary> listMembers(
            @RequestParam(required = false) java.util.List<Long> ids) {
        java.util.List<User> users = (ids == null || ids.isEmpty())
                ? userRepository.findAll()
                : userRepository.findByIdIn(ids);
        return users.stream()
                .map(u -> new MemberSummary(u.getId(), u.getName(), u.getRole()))
                .toList();
    }

    @GetMapping("/api/members/{id}")
    public User getMember(@PathVariable Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/api/admin/users")
    public java.util.List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/api/admin/users/{id}/deactivate")
    public User deactivateUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        user.setActive(false);
        return userRepository.save(user);
    }
}
