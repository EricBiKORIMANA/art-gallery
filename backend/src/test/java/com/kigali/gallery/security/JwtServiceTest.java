package com.kigali.gallery.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret",
                "super-secret-kigali-gallery-key-at-least-32-bytes-long");
        ReflectionTestUtils.setField(jwtService, "expirationHours", 8L);
    }

    @Test
    void generatesAndParsesValidJwtToken() {
        User user = new User();
        user.setUsername("admin_kigali");
        user.setRole(Role.ADMIN);

        String token = jwtService.generateToken(user);
        assertNotNull(token);

        Claims claims = jwtService.parse(token);
        assertEquals("admin_kigali", claims.getSubject());
        assertEquals("ADMIN", claims.get("role", String.class));
    }

    @Test
    void parseRejectsTamperedToken() {
        User user = new User();
        user.setUsername("curator1");
        user.setRole(Role.CURATOR);

        String token = jwtService.generateToken(user) + "tampered";

        assertThrows(JwtException.class, () -> jwtService.parse(token));
    }
}