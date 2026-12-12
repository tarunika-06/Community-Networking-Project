package com.examly.springapp.config;

import com.examly.springapp.entity.Community;
import com.examly.springapp.entity.Event;
import com.examly.springapp.entity.Post;
import com.examly.springapp.entity.User;
import com.examly.springapp.entity.enums.CommunityStatus;
import com.examly.springapp.entity.enums.EventStatus;
import com.examly.springapp.entity.enums.PostType;
import com.examly.springapp.entity.enums.Role;
import com.examly.springapp.entity.enums.TicketType;
import com.examly.springapp.repository.CommunityRepository;
import com.examly.springapp.repository.EventRepository;
import com.examly.springapp.repository.PostRepository;
import com.examly.springapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Seeds the database with demo users of every role, communities, upcoming
 * events (with geo coordinates around Chennai) and feed content so the
 * platform is usable the moment it starts. Runs only when no users exist
 * yet, and can be disabled with app.seed.enabled=false.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CommunityRepository communityRepository;
    private final EventRepository eventRepository;
    private final PostRepository postRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            log.info("Demo data seeding is disabled (app.seed.enabled=false)");
            return;
        }
        if (userRepository.count() > 0) {
            log.info("Database already contains data - skipping demo data seeding");
            return;
        }

        log.info("Seeding demo data...");
        LocalDateTime now = LocalDateTime.now();

        // ---------------- Users (one per role) ----------------
        User admin = user(1L, "Admin Kumar", "9876543210", "admin@example.com", "Admin@123", Role.ADMIN, now.minusDays(120));
        User priya = user(2L, "Priya Sharma", "9812345678", "priya@example.com", "Manager@123", Role.COMMUNITY_MANAGER, now.minusDays(95));
        User rahul = user(3L, "Rahul Verma", "9123456780", "rahul@example.com", "Organiser@123", Role.EVENT_ORGANISER, now.minusDays(80));
        User ananya = user(4L, "Ananya Iyer", "9012345678", "ananya@example.com", "Moderator@123", Role.MODERATOR, now.minusDays(60));
        User vikram = user(5L, "Vikram Singh", "9988776655", "vikram@example.com", "Member@123", Role.MEMBER, now.minusDays(45));
        User meera = user(6L, "Meera Nair", "9090909090", "meera@example.com", "Member@123", Role.MEMBER, now.minusDays(30));
        User arjun = user(7L, "Arjun Gupta", "9080706050", "arjun@example.com", "Member@123", Role.MEMBER, now.minusDays(12));
        User sneha = user(8L, "Sneha Reddy", "9000111222", "sneha@example.com", "Member@123", Role.MEMBER, now.minusDays(3));
        List<User> users = userRepository.saveAll(List.of(admin, priya, rahul, ananya, vikram, meera, arjun, sneha));
        log.info("Seeded {} demo users", users.size());

        // ---------------- Communities ----------------
        Community c1 = community("Chennai Creatives", priya.getId(), 1284, false, CommunityStatus.ACTIVE,
                "A home for designers, illustrators and makers in Chennai. Weekly studio sessions, " +
                        "monthly showcases and a warm community of people who love making things.",
                now.minusDays(300));
        Community c2 = community("Tech Founders Circle", rahul.getId(), 356, false, CommunityStatus.ACTIVE,
                "Founders and builders sharing real lessons on product, growth and fundraising. " +
                        "No pitch decks, just honest conversations over coffee.",
                now.minusDays(260));
        Community c3 = community("AI Enthusiasts India", ananya.getId(), 2403, true, CommunityStatus.ACTIVE,
                "Curated discussions on applied AI - from LLM engineering to on-device ML. " +
                        "Ask questions, share experiments and learn together.",
                now.minusDays(200));
        Community c4 = community("Green Thumbs Club", vikram.getId(), 512, false, CommunityStatus.ACTIVE,
                "Urban gardening, composting and terrace farming enthusiasts. We plant, we grow, " +
                        "and we share our harvests at monthly swaps.",
                now.minusDays(150));
        Community c5 = community("Book Lovers Lounge", meera.getId(), 87, true, CommunityStatus.ACTIVE,
                "A cosy private corner for slow readers. Monthly book circles, buddy reads and " +
                        "a very opinionated shelf of recommendations.",
                now.minusDays(90));
        Community c6 = community("Foodie Explorers", arjun.getId(), 764, false, CommunityStatus.ACTIVE,
                "Street food crawls, home-cook showdowns and honest reviews of the city's best " +
                        "eats - one hungry meetup at a time.",
                now.minusDays(40));
        List<Community> communities = communityRepository.saveAll(List.of(c1, c2, c3, c4, c5, c6));
        log.info("Seeded {} communities", communities.size());

        // ---------------- Events (future dates, geo around Chennai) ----------------
        Event e1 = event("AI & Machine Learning Meetup", rahul.getId(), now.plusDays(4).withHour(18).withMinute(30),
                "IIT Madras Research Park, Chennai", 12.9916, 80.2363, 120, TicketType.FREE, BigDecimal.ZERO, 64, EventStatus.PUBLISHED, now.minusDays(10));
        Event e2 = event("Design Sprint Workshop", priya.getId(), now.plusDays(6).withHour(10).withMinute(0),
                "Nungambakkam Cultural Centre, Chennai", 13.0569, 80.2425, 40, TicketType.PAID, new BigDecimal("499.00"), 22, EventStatus.PUBLISHED, now.minusDays(9));
        Event e3 = event("Founders Pitch Night", rahul.getId(), now.plusDays(8).withHour(19).withMinute(0),
                "The Raintree, Anna Salai, Chennai", 13.0635, 80.2555, 60, TicketType.FREE, BigDecimal.ZERO, 58, EventStatus.PUBLISHED, now.minusDays(8));
        Event e4 = event("Community Gardening Day", vikram.getId(), now.plusDays(12).withHour(8).withMinute(30),
                "Semmozhi Poonga, Chennai", 13.0390, 80.2440, 80, TicketType.FREE, BigDecimal.ZERO, 31, EventStatus.PUBLISHED, now.minusDays(7));
        Event e5 = event("Startup Founder AMA", ananya.getId(), now.plusDays(15).withHour(17).withMinute(30),
                "Hyatt Regency, Chennai", 13.0341, 80.2425, 150, TicketType.PAID, new BigDecimal("299.00"), 96, EventStatus.PUBLISHED, now.minusDays(6));
        Event e6 = event("Sunrise Photography Walk", arjun.getId(), now.plusDays(17).withHour(6).withMinute(0),
                "Marina Beach, Chennai", 13.0500, 80.2824, 25, TicketType.PAID, new BigDecimal("199.00"), 25, EventStatus.PUBLISHED, now.minusDays(5));
        Event e7 = event("Hands-on Data Science Bootcamp", rahul.getId(), now.plusDays(21).withHour(9).withMinute(30),
                "Anna University, Chennai", 13.0120, 80.2356, 50, TicketType.PAID, new BigDecimal("1499.00"), 12, EventStatus.PUBLISHED, now.minusDays(4));
        Event e8 = event("Vegan Street Food Festival", meera.getId(), now.plusDays(25).withHour(11).withMinute(0),
                "Besant Nagar Beach Road, Chennai", 13.0185, 80.2675, 500, TicketType.PAID, new BigDecimal("299.00"), 203, EventStatus.PUBLISHED, now.minusDays(3));
        Event e9 = event("Bengaluru Product Meetup", priya.getId(), now.plusDays(30).withHour(18).withMinute(0),
                "Koramangala Social, Bengaluru", 12.9352, 77.6245, 200, TicketType.PAID, new BigDecimal("399.00"), 74, EventStatus.PUBLISHED, now.minusDays(2));
        List<Event> events = eventRepository.saveAll(List.of(e1, e2, e3, e4, e5, e6, e7, e8, e9));
        log.info("Seeded {} upcoming events", events.size());

        // ---------------- Posts / feed content ----------------
        List<Post> posts = List.of(
                post(ananya.getId(), c3.getId(), PostType.ARTICLE,
                        "We just ran a local RAG pipeline over 40k documents in under 2 seconds. " +
                                "Sharing the architecture + the mistakes we made along the way so you don't repeat them. Ask me anything!",
                        34, 12, false, now.minusHours(2)),
                post(rahul.getId(), c2.getId(), PostType.TEXT,
                        "Pitch Night is 58/60 full! If you're on the waitlist, DM me - we might squeeze " +
                                "in a few more seats before Thursday.",
                        18, 6, false, now.minusHours(5)),
                post(meera.getId(), c5.getId(), PostType.TEXT,
                        "This month's book is 'The House in the Cerulean Sea'. Buddy read starts Monday - " +
                                "who's in? Trigger warning: extreme cosiness ahead.",
                        27, 9, false, now.minusHours(9)),
                post(arjun.getId(), c6.getId(), PostType.POLL,
                        "Poll: Which street should our next food crawl hit - Sowcarpet biryani lane or " +
                                "Kotturpuram's dosa trail? Votes decide!",
                        41, 23, false, now.minusHours(26)),
                post(vikram.getId(), c4.getId(), PostType.TEXT,
                        "Harvest update: our terrace tomatoes are going crazy this season. If anyone " +
                                "wants saplings, I'm bringing a bunch to Saturday's gardening day.",
                        52, 15, false, now.minusDays(1).plusHours(3)),
                post(priya.getId(), c1.getId(), PostType.ARTICLE,
                        "Recap: 40 of you joined the zine-making jam! Here's the photo gallery and the " +
                                "top 5 prompts from the night. Next up: the Design Sprint Workshop - seats are limited.",
                        88, 31, false, now.minusDays(2)),
                post(admin.getId(), null, PostType.TEXT,
                        "Welcome to the Community Networking & Events Discovery Platform! Find a community " +
                                "that fits you, RSVP to an event near you, and share what you're working on. Happy connecting!",
                        120, 45, false, now.minusDays(3)),
                post(sneha.getId(), c2.getId(), PostType.TEXT,
                        "First meetup nerves - what should a first-timer expect at the founders circle? " +
                                "Trying to work up the courage to come this Thursday.",
                        15, 4, false, now.minusDays(3).plusHours(6)),
                post(arjun.getId(), c6.getId(), PostType.TEXT,
                        "Someone spammed the group with 'free money' links. Reporting this post - please " +
                                "don't click anything like it.",
                        9, 2, true, now.minusHours(1)),
                post(ananya.getId(), null, PostType.POLL,
                        "Poll: what should we add next - 1) community chat rooms  2) skill matchmaking  " +
                                "3) more analytics for organisers?",
                        66, 28, false, now.minusDays(4))
        );
        postRepository.saveAll(posts);
        log.info("Seeded {} posts", posts.size());
        log.info("Demo data seeding complete. Demo accounts: admin@example.com / vikram@example.com (password @123 variants - see README)");
    }

    private User user(Long id, String name, String phone, String email, String rawPassword, Role role, LocalDateTime created) {
        return User.builder()
                .id(id)
                .name(name)
                .phoneNumber(phone)
                .email(email)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .role(role)
                .isActive(true)
                .createdDate(created)
                .build();
    }

    private Community community(String name, Long managerId, int memberCount, boolean isPrivate,
                                CommunityStatus status, String description, LocalDateTime createdAt) {
        return Community.builder()
                .name(name)
                .description(description)
                .managerId(managerId)
                .memberCount(memberCount)
                .isPrivate(isPrivate)
                .status(status)
                .createdAt(createdAt)
                .build();
    }

    private Event event(String title, Long organiserId, LocalDateTime eventDate, String location,
                        Double lat, Double lng, int capacity, TicketType ticketType, BigDecimal price,
                        int rsvpCount, EventStatus status, LocalDateTime createdAt) {
        return Event.builder()
                .title(title)
                .organiserId(organiserId)
                .eventDate(eventDate.truncatedTo(ChronoUnit.MINUTES))
                .location(location)
                .lat(lat)
                .lng(lng)
                .capacity(capacity)
                .ticketType(ticketType)
                .price(price)
                .rsvpCount(rsvpCount)
                .status(status)
                .createdAt(createdAt)
                .build();
    }

    private Post post(Long authorId, Long communityId, PostType type, String content,
                      int likeCount, int commentCount, boolean flagged, LocalDateTime createdAt) {
        return Post.builder()
                .authorId(authorId)
                .communityId(communityId)
                .postType(type)
                .content(content)
                .likeCount(likeCount)
                .commentCount(commentCount)
                .isFlagged(flagged)
                .createdAt(createdAt)
                .build();
    }
}
