package com.examly.springapp.dto;

import com.examly.springapp.entity.enums.PostType;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PostRequest {

    private Long communityId;

    @NotBlank(message = "Post content is required")
    private String content;

    private PostType postType;
}
