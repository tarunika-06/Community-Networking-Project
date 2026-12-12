package com.examly.springapp.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {

    @NotBlank(message = "Email, user ID, or mobile is required")
    private String identifier; // email, userId, or phone

    @NotBlank(message = "Password is required")
    private String password;
}
