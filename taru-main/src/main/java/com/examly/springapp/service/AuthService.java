package com.examly.springapp.service;

import com.examly.springapp.dto.AuthResponse;
import com.examly.springapp.dto.LoginRequest;
import com.examly.springapp.dto.RegisterRequest;
import com.examly.springapp.dto.UpdateProfileRequest;
import com.examly.springapp.entity.User;
import com.examly.springapp.entity.enums.Role;
import com.examly.springapp.exception.ResourceNotFoundException;
import com.examly.springapp.repository.UserRepository;
import com.examly.springapp.security.JwtUtil;
import com.examly.springapp.security.UserPrincipal;
import jakarta.persistence.EntityExistsException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * FR1: User Registration and Authentication
 * FR2: Session Management
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final ValidationUtil validationUtil;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        validationUtil.validateName(request.getName());
        validationUtil.validatePhone(request.getPhoneNumber());
        validationUtil.validateRole(request.getRole()); // never grant privileged roles via public sign-up

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new EntityExistsException("This email is already registered");
        }

        User user = User.builder()
                .name(request.getName())
                .phoneNumber(request.getPhoneNumber())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole() != null ? request.getRole() : Role.MEMBER)
                .isActive(true)
                .build();

        User saved = userRepository.save(user);
        log.info("New user registered: id={}, email={}, role={}", saved.getId(), saved.getEmail(), saved.getRole());

        String token = jwtUtil.generateToken(saved.getId(), saved.getEmail(), saved.getRole().name());

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(saved.getId())
                .name(saved.getName())
                .email(saved.getEmail())
                .role(saved.getRole())
                .message("Registration successful! Please verify your email.")
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getIdentifier(), request.getPassword())
            );
            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();

            User user = userRepository.findById(principal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            user.setLastLogin(LocalDateTime.now());
            userRepository.save(user);

            String token = jwtUtil.generateToken(principal.getId(), principal.getEmail(), principal.getRole());

            return AuthResponse.builder()
                    .token(token)
                    .tokenType("Bearer")
                    .userId(principal.getId())
                    .name(user.getName())
                    .email(principal.getEmail())
                    .role(user.getRole())
                    .message("Login successful")
                    .build();
        } catch (org.springframework.security.core.AuthenticationException ex) {
            throw new BadCredentialsException("Invalid credentials. Please check your email and password.");
        }
    }

    @Transactional
    public User updateProfile(Long userId, UpdateProfileRequest request) {
        validationUtil.validateName(request.getName());
        validationUtil.validatePhone(request.getPhoneNumber());

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setName(request.getName());
        user.setPhoneNumber(request.getPhoneNumber());
        return userRepository.save(user);
    }
}
