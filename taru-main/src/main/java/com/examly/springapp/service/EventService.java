package com.examly.springapp.service;

import com.examly.springapp.dto.EventRequest;
import com.examly.springapp.entity.Event;
import com.examly.springapp.entity.enums.EventStatus;
import com.examly.springapp.exception.DuplicateEventException;
import com.examly.springapp.exception.ResourceNotFoundException;
import com.examly.springapp.exception.UnauthorisedAccessException;
import com.examly.springapp.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

/**
 * FR4: Event Registration and Management.
 * Event discovery with geo-location filter (haversine distance).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private static final double EARTH_RADIUS_KM = 6371.0;

    @Transactional
    public Event createEvent(EventRequest request, Long organiserId) {
        if (eventRepository.existsByTitleIgnoreCaseAndEventDate(request.getTitle(), request.getEventDate())) {
            throw new DuplicateEventException("An event with this title and date already exists");
        }

        Event event = Event.builder()
                .title(request.getTitle())
                .organiserId(organiserId)
                .eventDate(request.getEventDate())
                .location(request.getLocation())
                .lat(request.getLat())
                .lng(request.getLng())
                .capacity(request.getCapacity())
                .ticketType(request.getTicketType() != null ? request.getTicketType() : com.examly.springapp.entity.enums.TicketType.FREE)
                .price(request.getPrice() != null ? request.getPrice() : java.math.BigDecimal.ZERO)
                .rsvpCount(0)
                .status(EventStatus.PUBLISHED)
                .build();

        Event saved = eventRepository.save(event);
        log.info("Event created: id={}, title={}, organiser={}", saved.getId(), saved.getTitle(), organiserId);
        return saved;
    }

    public List<Event> discoverUpcoming() {
        return eventRepository.findByEventDateAfterAndStatus(LocalDateTime.now(), EventStatus.PUBLISHED);
    }

    /**
     * Discover events near a given lat/lng within a radius (km), sorted by distance.
     */
    public List<Event> discoverNearby(double lat, double lng, double radiusKm) {
        return discoverUpcoming().stream()
                .filter(e -> e.getLat() != null && e.getLng() != null)
                .filter(e -> distanceKm(lat, lng, e.getLat(), e.getLng()) <= radiusKm)
                .sorted(Comparator.comparingDouble(e -> distanceKm(lat, lng, e.getLat(), e.getLng())))
                .toList();
    }

    private double distanceKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return EARTH_RADIUS_KM * c;
    }

    public List<Event> getAll() {
        return eventRepository.findAll();
    }

    public Event getById(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));
    }

    @Transactional
    public Event rsvp(Long id) {
        Event event = getById(id);
        if (event.getCapacity() != null && event.getRsvpCount() >= event.getCapacity()) {
            throw new IllegalStateException("Event has reached full capacity");
        }
        event.setRsvpCount(event.getRsvpCount() + 1);
        return eventRepository.save(event);
    }

    @Transactional
    public Event updateEvent(Long id, EventRequest request, Long requesterId, boolean isAdmin) {
        Event event = getById(id);
        if (!isAdmin && !event.getOrganiserId().equals(requesterId)) {
            throw new UnauthorisedAccessException("You are not authorised to modify this event");
        }
        event.setTitle(request.getTitle());
        event.setEventDate(request.getEventDate());
        event.setLocation(request.getLocation());
        event.setLat(request.getLat());
        event.setLng(request.getLng());
        event.setCapacity(request.getCapacity());
        if (request.getTicketType() != null) {
            event.setTicketType(request.getTicketType());
        }
        if (request.getPrice() != null) {
            event.setPrice(request.getPrice());
        }
        return eventRepository.save(event);
    }

    @Transactional
    public void cancelEvent(Long id, Long requesterId, boolean isAdmin) {
        Event event = getById(id);
        if (!isAdmin && !event.getOrganiserId().equals(requesterId)) {
            throw new UnauthorisedAccessException("You are not authorised to cancel this event");
        }
        event.setStatus(EventStatus.CANCELLED);
        eventRepository.save(event);
    }

    public java.util.Map<String, Object> analytics(Long id) {
        Event event = getById(id);
        java.util.Map<String, Object> stats = new java.util.LinkedHashMap<>();
        stats.put("eventId", event.getId());
        stats.put("title", event.getTitle());
        stats.put("rsvpCount", event.getRsvpCount());
        stats.put("capacity", event.getCapacity());
        stats.put("fillRate", event.getCapacity() != null && event.getCapacity() > 0
                ? (double) event.getRsvpCount() / event.getCapacity() : null);
        stats.put("status", event.getStatus());
        return stats;
    }
}
