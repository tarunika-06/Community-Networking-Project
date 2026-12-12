package com.examly.springapp;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

// h2 profile keeps tests self-contained (no local MySQL needed for mvn test)
@SpringBootTest
@ActiveProfiles("h2")
class SpringappApplicationTests {

    @Test
    void contextLoads() {
    }
}
