package com.examly.springapp.dto;

import com.examly.springapp.entity.enums.Role;

/**
 * Minimal public member profile (no contact details) used for author /
 * organiser name lookups on public pages.
 */
public record MemberSummary(Long id, String name, Role role) {
}
