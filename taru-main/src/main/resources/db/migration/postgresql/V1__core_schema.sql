-- ============================================================
-- V1: core schema (users, communities, events, posts)
-- PostgreSQL variant - used by the postgres profile.
-- Enum fields are VARCHAR(255) as Hibernate's PostgreSQL
-- dialect emits for @Enumerated(EnumType.STRING).
-- ============================================================

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    created_date  TIMESTAMP(6) WITHOUT TIME ZONE DEFAULT NULL,
    email         VARCHAR(255)  NOT NULL,
    is_active     BOOLEAN       NOT NULL,
    last_login    TIMESTAMP(6) WITHOUT TIME ZONE DEFAULT NULL,
    name          VARCHAR(100)  NOT NULL,
    password_hash VARCHAR(255)  NOT NULL,
    phone_number  VARCHAR(10)   NOT NULL,
    role          VARCHAR(255)  NOT NULL,
    CONSTRAINT uk_users_email UNIQUE (email)
);

CREATE TABLE communities (
    id           BIGSERIAL PRIMARY KEY,
    created_at   TIMESTAMP(6) WITHOUT TIME ZONE DEFAULT NULL,
    description  TEXT,
    is_private   BOOLEAN       DEFAULT NULL,
    manager_id   BIGINT        NOT NULL,
    member_count INTEGER       DEFAULT NULL,
    name         VARCHAR(255)  NOT NULL,
    status       VARCHAR(255)  DEFAULT NULL
);

CREATE TABLE events (
    id           BIGSERIAL PRIMARY KEY,
    capacity     INTEGER        DEFAULT NULL,
    created_at   TIMESTAMP(6) WITHOUT TIME ZONE DEFAULT NULL,
    event_date   TIMESTAMP(6) WITHOUT TIME ZONE NOT NULL,
    lat          DOUBLE PRECISION DEFAULT NULL,
    lng          DOUBLE PRECISION DEFAULT NULL,
    location     VARCHAR(255)   DEFAULT NULL,
    organiser_id BIGINT         NOT NULL,
    price        NUMERIC(38,2)  DEFAULT NULL,
    rsvp_count   INTEGER        DEFAULT NULL,
    status       VARCHAR(255)   DEFAULT NULL,
    ticket_type  VARCHAR(255)   NOT NULL,
    title        VARCHAR(255)   NOT NULL
);

CREATE TABLE posts (
    id            BIGSERIAL PRIMARY KEY,
    author_id     BIGINT         NOT NULL,
    comment_count INTEGER        DEFAULT NULL,
    community_id  BIGINT         DEFAULT NULL,
    content       TEXT           NOT NULL,
    created_at    TIMESTAMP(6) WITHOUT TIME ZONE DEFAULT NULL,
    is_flagged    BOOLEAN        DEFAULT NULL,
    like_count    INTEGER        DEFAULT NULL,
    post_type     VARCHAR(255)   DEFAULT NULL
);
