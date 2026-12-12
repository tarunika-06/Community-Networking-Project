package com.examly.springapp.controller;

import com.examly.springapp.dto.EventRequest;
import com.examly.springapp.entity.Event;
import com.examly.springapp.security.UserPrincipal;
import com.examly.springapp.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * POST /api/events
 * GET  /api/events/discover  (supports lat/lng/radiusKm geo-filter)
 * PUT  /api/events/{id}/rsvp
 * GET  /api/events/{id}/analytics
 */
@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;

    @PostMapping
    public ResponseEntity<Event> create(@Valid @RequestBody EventRequest request,
                                         @AuthenticationPrincipal UserPrincipal principal) {
        Event created = eventService.createEvent(request, principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/discover")
    public List<Event> discover(@RequestParam(required = false) Double lat,
                                 @RequestParam(required = false) Double lng,
                                 @RequestParam(required = false, defaultValue = "25") Double radiusKm) {
        if (lat != null && lng != null) {
            return eventService.discoverNearby(lat, lng, radiusKm);
        }
        return eventService.discoverUpcoming();
    }

    @GetMapping
    public List<Event> getAll() {
        return eventService.getAll();
    }

    @GetMapping("/{id}")
    public Event getById(@PathVariable Long id) {
        return eventService.getById(id);
    }

    @PutMapping("/{id}/rsvp")
    public Event rsvp(@PathVariable Long id) {
        return eventService.rsvp(id);
    }

    @GetMapping("/{id}/analytics")
    public Map<String, Object> analytics(@PathVariable Long id) {
        return eventService.analytics(id);
    }

    @PutMapping("/{id}")
    public Event update(@PathVariable Long id, @Valid @RequestBody EventRequest request,
                         @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getRole().equals("ADMIN");
        return eventService.updateEvent(id, request, principal.getId(), isAdmin);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancel(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getRole().equals("ADMIN");
        eventService.cancelEvent(id, principal.getId(), isAdmin);
        return ResponseEntity.ok().body(Map.of("message", "Event cancelled"));
    }
}
