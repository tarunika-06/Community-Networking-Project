# Sangam — Community Networking & Events Discovery Platform

A full-stack, ready-to-use community platform: sign up, join communities, discover
geo-nearby events, RSVP, post to the feed, moderate content, and manage the platform —
with a polished, responsive React UI on top of a secure Spring Boot API.

Built against SRS #16 (*Community Networking and Events Discovery Platform*) and the
AD UI/UX designs (Landing, Login, Register, Dashboard, Discover screens).

---

## What's inside

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite, React Router, lucide-react icons, hand-rolled design system (no UI framework) |
| Backend | Java 17, Spring Boot 3.2, Spring Security + JWT (HS256), Spring Data JPA, Flyway (versioned schema) |
| Database | MySQL (dev default, persistent) · H2 in-memory + file-backed H2 profiles · PostgreSQL profile · Docker Compose |
| Docs | Swagger/OpenAPI 3 (`/swagger-ui.html`) |

### Features
- **Auth & RBAC** — register/login/logout with JWT; roles `MEMBER`, `EVENT_ORGANISER`,
  `COMMUNITY_MANAGER`, `MODERATOR`, `ADMIN`; role-aware UI (nav, dashboard, guards).
  Privileged roles (`ADMIN`) can **not** be self-assigned at sign-up.
- **Communities** — create public or private communities; private communities ask
  guests to sign in and their posts never leak into the public feed.
- **Events** — create with geo-coordinates, ticket type + price + capacity; distance-based
  discovery (`/api/events/discover?lat=&lng=&radiusKm=`), RSVP with fill-rate analytics.
- **Content feed** — posts / articles / polls, likes, community chips, report-to-moderation.
- **Moderation & admin** — flag queue for moderators/managers/admins; admin panel to
  view every user, event, community and flagged post and deactivate accounts.
- **Demo data** — on first boot the backend seeds realistic users of every role,
  6 communities (2 private), 9 geo-tagged events and a populated feed.

---

## Quick start (Docker — recommended)

Requires Docker with Compose v2.

```bash
docker compose up --build
```

Then open:

- **App UI → http://localhost:8081**
- API & Swagger → http://localhost:8080/swagger-ui.html
- H2/MySQL console is internal in this mode (see *Local dev* for the console)

If ports 8080/8081 are already taken, remap them in `docker-compose.yml`
(e.g. `"9081:80"` for the frontend).

### Demo accounts

All passwords follow the pattern `Role@123`:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@123` |
| Community Manager | `priya@example.com` | `Manager@123` |
| Event Organiser | `rahul@example.com` | `Organiser@123` |
| Moderator | `ananya@example.com` | `Moderator@123` |
| Member | `vikram@example.com` | `Member@123` |
| Member | `meera@example.com` | `Member@123` |
| Member | `arjun@example.com` | `Member@123` |
| Member | `sneha@example.com` | `Member@123` |

The sign-in page has one-click **demo quick-fill** buttons for Admin / Organiser / Member.

---

## Local development

### 1. Backend (Spring Boot)

Prerequisites: Java 17+, Maven, and a local MySQL server on `localhost:3306`.

```bash
mvn spring-boot:run          # starts on http://localhost:8080 against local MySQL (persistent)
```

- **Default datasource is MySQL** (profile `mysql`): database `community_networking_db`
  is created automatically on first boot and **data survives restarts**. Demo data is
  seeded only when the database is empty, so your records are never duplicated.
- Default credentials: `root` / `root123` — override with env vars `DB_USERNAME` / `DB_PASSWORD`.
- Swagger UI: http://localhost:8080/swagger-ui.html
- Toggle demo data: `mvn spring-boot:run -Dspring-boot.run.arguments=--app.seed.enabled=false`

**No MySQL handy? Use the file-backed H2 profile** — persistent, zero setup, no Docker:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=h2-file   # persists to ./data/communitydb
```

- Data survives restarts; demo data is seeded only when the database is empty.
- H2 console: http://localhost:8080/h2-console (JDBC URL `jdbc:h2:file:./data/communitydb`, user `sa`, blank password)
- To reset back to a fresh seeded state, stop the app and delete the `data/` folder.

**Other profiles:**
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=h2        # in-memory demo, zero config, data lost on restart
mvn spring-boot:run -Dspring-boot.run.profiles=mysql     # explicit MySQL (the default)
mvn spring-boot:run -Dspring-boot.run.profiles=postgres  # PostgreSQL on :5432
```

- H2 console (h2 profile only): http://localhost:8080/h2-console
  (JDBC URL `jdbc:h2:mem:communitydb`, user `sa`, blank password)

### Database schema & migrations

The schema is owned by **Flyway** (`spring.jpa.hibernate.ddl-auto=none`) and versioned
migrations live under `src/main/resources/db/migration/<engine>/`:

```
db/migration/
├── mysql/      V1__core_schema.sql   (used by the mysql profile / Docker)
├── h2/         V1__core_schema.sql   (h2 and h2-file profiles, incl. tests)
└── postgresql/ V1__core_schema.sql   (postgres profile)
```

- Migrations run automatically on boot, **before** JPA initialises.
- Databases that were created before Flyway (by the old `ddl-auto=update`) are
  auto-baselined at version 1 on first boot — existing data is preserved untouched.
- Adding a schema change: create the next version (`V2__...`) in **each** engine
  directory that you support (MySQL, H2, PostgreSQL), keeping the SQL engine-appropriate.
- Reset a dev database completely: MySQL → drop/recreate `community_networking_db`;
  H2 file → delete the `data/` folder. Demo data re-seeds automatically on the next boot.

### 2. Frontend (React + Vite)

Prerequisites: Node 18+.

```bash
cd frontend
npm install
npm run dev                  # starts on http://localhost:8081, proxies /api → http://localhost:8080
```

Running the backend on another port? Point the dev proxy at it:

```bash
VITE_API_PROXY_TARGET=http://localhost:8083 npm run dev
```

Production build + local preview:

```bash
npm run build && npm run preview
```

---

## Project structure

```
├── docker-compose.yml        # frontend + backend + mysql
├── Dockerfile                # backend image (multi-stage)
├── frontend/
│   ├── Dockerfile            # nginx image serving the built SPA
│   ├── nginx.conf            # SPA fallback + /api proxy → backend
│   └── src/
│       ├── pages/            # Landing, Login, Register, Discover, Dashboard, Feed,
│       │                     # Event/Community detail, Create forms, Profile,
│       │                     # Moderation, Admin, NotFound
│       ├── components/       # Navbar, Layout, cards, composer, UI kit, guards
│       ├── lib/              # api client, auth context, hooks, toasts, formatting
│       └── styles/           # design system (base.css, app.css)
└── src/main/java/com/examly/springapp/
    ├── config/               # Security, CORS, OpenAPI, DataSeeder
    ├── controller/           # Auth, User, Community, Event, Post
    ├── dto/                  # typed request/response objects
    ├── entity/               # JPA entities + enums
    ├── exception/            # typed exceptions + global handler
    ├── repository/
    ├── security/             # JWT util/filter, UserDetails
    └── service/
```

## Key API endpoints

**Auth** — `POST /api/auth/register` · `POST /api/auth/login` (`identifier` = email/phone + `password`) · `POST /api/auth/logout`

**Members** — `GET/PUT /api/users/profile` · `GET /api/members` (batch name resolution) · `GET /api/members/{id}`

**Communities** — `POST /api/communities` · `GET /api/communities/discover` (public) · `GET /api/communities/{id}` · `PUT /api/communities/{id}/join` · `PUT/DELETE /api/communities/{id}`

**Events** — `POST /api/events` · `GET /api/events/discover?lat=&lng=&radiusKm=` · `GET /api/events/{id}` · `PUT /api/events/{id}/rsvp` · `GET /api/events/{id}/analytics` · `PUT/DELETE /api/events/{id}`

**Content** — `POST /api/posts` · `GET /api/feed` · `GET /api/posts/community/{id}` · `PUT /api/posts/{id}/like` · `POST /api/posts/{id}/report` · `GET /api/posts/flagged` (mod+) · `PUT /api/posts/{id}/clear-flag` (mod+)

**Admin** — `GET /api/admin/users` · `PUT /api/admin/users/{id}/deactivate`

## Validation rules & error handling

- **Name**: letters/spaces only, 2–100 chars · **Phone**: exactly 10 digits
- **Password**: 8+ chars with upper, lower, digit and special character · **Event date**: in the future
- All errors return structured JSON (`status`, `message`, `fieldErrors`) via `GlobalExceptionHandler`.

## Environment variables

| Variable | Purpose | Default |
|---|---|---|
| `JWT_SECRET` | HMAC-SHA256 signing key | dev fallback — **override in production** |
| `JWT_EXPIRATION_MS` | Token lifetime | 8 h |
| `DB_USERNAME` / `DB_PASSWORD` | MySQL/Postgres credentials | root / root123 (matches local dev default) |
| `SEED_DEMO_DATA` | Seed demo users/communities/events/posts on empty DB | `true` |

## Privacy & moderation behaviour

- `/api/feed` (public) only surfaces posts from **public** communities + standalone posts;
  private-community content stays inside the community (sign-in required).
- Members can report posts; flagged posts appear in the moderation queue for
  Moderator / Community Manager / Admin, who clear or delete them.
- Admin can deactivate any account; deactivated users cannot log in.
