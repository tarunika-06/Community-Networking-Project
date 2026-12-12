package com.examly.springapp.entity;

import com.examly.springapp.entity.enums.EventStatus;
import com.examly.springapp.entity.enums.TicketType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(name = "organiser_id", nullable = false)
    private Long organiserId;

    @Column(name = "event_date", nullable = false)
    private LocalDateTime eventDate;

    @Column
    private String location;

    @Column
    private Double lat;

    @Column
    private Double lng;

    @Column
    private Integer capacity;

    @Enumerated(EnumType.STRING)
    @Column(name = "ticket_type", nullable = false)
    @Builder.Default
    private TicketType ticketType = TicketType.FREE;

    @Column
    @Builder.Default
    private BigDecimal price = BigDecimal.ZERO;

    @Column(name = "rsvp_count")
    @Builder.Default
    private Integer rsvpCount = 0;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private EventStatus status = EventStatus.PUBLISHED;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }
}
