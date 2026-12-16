package com.kigali.gallery.security;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootTest
@AutoConfigureMockMvc
@Import(SecurityConfigTest.PingController.class)
@TestPropertySource(properties = {
        "app.security.enabled=true",
        "app.jwt.secret=super-secret-kigali-gallery-key-at-least-32-bytes-long"
})
class SecurityConfigTest {

    @RestController
    static class PingController {
        @GetMapping("/api/users/ping")
        String ping() {
            return "ok";
        }
    }

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepo;

    @Test
    void unauthenticatedRequestReturns401() throws Exception {
        mockMvc.perform(get("/api/users/ping"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().string("Authentication is required"));
    }

    @Test
    void artistRoleGets403OnAdminOnlyEndpoint() throws Exception {
        var auth = new UsernamePasswordAuthenticationToken(
                "artist1", null, List.of(new SimpleGrantedAuthority("ROLE_ARTIST")));

        mockMvc.perform(get("/api/users/ping").with(authentication(auth)))
                .andExpect(status().isForbidden())
                .andExpect(content().string("You do not have permission to do this"));
    }

    @Test
    void adminRoleAccessesProtectedEndpoint() throws Exception {
        var auth = new UsernamePasswordAuthenticationToken(
                "admin1", null, List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

        mockMvc.perform(get("/api/users/ping").with(authentication(auth)))
                .andExpect(status().isOk())
                .andExpect(content().string("ok"));
    }
}