package com.examly.springapp.service;

import com.examly.springapp.entity.enums.Role;
import com.examly.springapp.exception.InvalidNameException;
import com.examly.springapp.exception.InvalidPhoneException;
import com.examly.springapp.exception.InvalidRoleException;
import org.springframework.stereotype.Component;

import java.util.EnumSet;
import java.util.Set;

import java.util.regex.Pattern;

/**
 * Shared field validation rules (Appendix C: Validation Rules Summary).
 * Name: alphabetic characters and spaces only, 2-100 characters.
 * Phone: exactly 10 consecutive numeric digits.
 */
@Component
public class ValidationUtil {

    private static final Pattern NAME_PATTERN = Pattern.compile("^[A-Za-z ]{2,100}$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^[0-9]{10}$");

    public void validateName(String name) {
        if (name == null || !NAME_PATTERN.matcher(name).matches()) {
            throw new InvalidNameException("Name must not contain numbers or special characters");
        }
    }

    public void validatePhone(String phone) {
        if (phone == null || !PHONE_PATTERN.matcher(phone).matches()) {
            throw new InvalidPhoneException("Phone Number must be exactly 10 digits long");
        }
    }

    /** Roles a user may pick at self-registration. Privileged roles (ADMIN, GUEST) are granted only by the platform. */
    private static final Set<Role> SELF_SERVICE_ROLES = EnumSet.of(
            Role.MEMBER, Role.EVENT_ORGANISER, Role.COMMUNITY_MANAGER, Role.MODERATOR);

    public void validateRole(Role role) {
        if (role != null && !SELF_SERVICE_ROLES.contains(role)) {
            throw new InvalidRoleException("Role " + role + " cannot be assigned during registration");
        }
    }
}
