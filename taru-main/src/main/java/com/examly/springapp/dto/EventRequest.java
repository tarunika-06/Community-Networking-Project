package com.examly.springapp.dto;

import com.examly.springapp.entity.enums.TicketType;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class EventRequest {

    @NotBlank(message = "Event title is required")
    private String title;

    @NotNull(message = "Event date is required")
    @Future(message = "Event must be future")
    private LocalDateTime eventDate;

    private String location;
    private Double lat;
    private Double lng;
    private Integer capacity;

    private TicketType ticketType;

    @PositiveOrZero(message = "Price must be non-negative")
    private BigDecimal price;
}
