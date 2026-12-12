package com.examly.springapp.exception;

/**
 * Thrown when a self-registration requests a role that cannot be granted
 * through the public sign-up flow (e.g. ADMIN).
 * HTTP Status: 400 Bad Request
 */
public class InvalidRoleException extends RuntimeException {
    public InvalidRoleException(String message) {
        super(message);
    }
}
