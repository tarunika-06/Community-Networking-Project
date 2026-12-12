package com.examly.springapp.repository;

import com.examly.springapp.entity.Event;
import com.examly.springapp.entity.enums.EventStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByOrganiserId(Long organiserId);
    List<Event> findByStatus(EventStatus status);
    List<Event> findByEventDateAfterAndStatus(LocalDateTime now, EventStatus status);
    List<Event> findByTitleContainingIgnoreCase(String title);
    boolean existsByTitleIgnoreCaseAndEventDate(String title, LocalDateTime eventDate);
}
