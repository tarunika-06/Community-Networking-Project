-- ============================================================
-- V1: core schema (users, communities, events, posts)
-- MySQL variant - mirrors the schema previously produced by
-- Hibernate ddl-auto so pre-Flyway databases match V1 exactly.
-- ============================================================

CREATE TABLE users (
    id            BIGINT        NOT NULL AUTO_INCREMENT,
    created_date  DATETIME(6)   DEFAULT NULL,
    email         VARCHAR(255)  NOT NULL,
    is_active     BIT(1)        NOT NULL,
    last_login    DATETIME(6)   DEFAULT NULL,
    name          VARCHAR(100)  NOT NULL,
    password_hash VARCHAR(255)  NOT NULL,
    phone_number  VARCHAR(10)   NOT NULL,
    role          ENUM('GUEST', 'MEMBER', 'MODERATOR', 'EVENT_ORGANISER', 'COMMUNITY_MANAGER', 'ADMIN') NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE communities (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    created_at   DATETIME(6)  DEFAULT NULL,
    description  TEXT,
    is_private   BIT(1)       DEFAULT NULL,
    manager_id   BIGINT       NOT NULL,
    member_count INT          DEFAULT NULL,
    name         VARCHAR(255) NOT NULL,
    status       ENUM('ACTIVE', 'ARCHIVED') DEFAULT NULL,
    PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE events (
    id           BIGINT        NOT NULL AUTO_INCREMENT,
    capacity     INT           DEFAULT NULL,
    created_at   DATETIME(6)   DEFAULT NULL,
    event_date   DATETIME(6)   NOT NULL,
    lat          DOUBLE        DEFAULT NULL,
    lng          DOUBLE        DEFAULT NULL,
    location     VARCHAR(255)  DEFAULT NULL,
    organiser_id BIGINT        NOT NULL,
    price        DECIMAL(38,2) DEFAULT NULL,
    rsvp_count   INT           DEFAULT NULL,
    status       ENUM('PUBLISHED', 'COMPLETED', 'CANCELLED') DEFAULT NULL,
    ticket_type  ENUM('FREE', 'PAID') NOT NULL,
    title        VARCHAR(255)  NOT NULL,
    PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE posts (
    id            BIGINT      NOT NULL AUTO_INCREMENT,
    author_id     BIGINT      NOT NULL,
    comment_count INT         DEFAULT NULL,
    community_id  BIGINT      DEFAULT NULL,
    content       TEXT        NOT NULL,
    created_at    DATETIME(6) DEFAULT NULL,
    is_flagged    BIT(1)      DEFAULT NULL,
    like_count    INT         DEFAULT NULL,
    post_type     ENUM('TEXT', 'IMAGE', 'ARTICLE', 'POLL') DEFAULT NULL,
    PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
