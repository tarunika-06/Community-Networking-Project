package com.examly.springapp.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CommunityRequest {

    @NotBlank(message = "Community name is required")
    private String name;

    private String description;

    private boolean isPrivate;
}
