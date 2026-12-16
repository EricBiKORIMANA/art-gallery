package com.kigali.gallery.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import com.kigali.gallery.model.Artist;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepo;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private User activeArtistUser;

    @BeforeEach
    void setUp() {
        Artist artist = new Artist();
        artist.setArtistCode("ART-0007");

        activeArtistUser = new User();
        activeArtistUser.setUsername("aline_art");
        activeArtistUser.setPasswordHash(encoder.encode("secret123"));
        activeArtistUser.setRole(Role.ARTIST);
        activeArtistUser.setEnabled(true);
        activeArtistUser.setArtist(artist);
    }

    @Test
    void loginSucceedsForValidEnabledUser() {
        LoginRequest req = new LoginRequest();
        req.setUsername("  aline_art  ");
        req.setPassword("secret123");

        when(userRepo.findByUsername("aline_art")).thenReturn(Optional.of(activeArtistUser));
        when(jwtService.generateToken(activeArtistUser)).thenReturn("jwt-token-123");

        Optional<LoginResponse> response = authService.login(req);

        assertTrue(response.isPresent());
        assertEquals("jwt-token-123", response.get().getToken());
        assertEquals("aline_art", response.get().getUsername());
        assertEquals(Role.ARTIST, response.get().getRole());
        assertEquals("ART-0007", response.get().getArtistCode());
    }

    @Test
    void loginRejectsMissingCredentialsWrongPasswordOrDisabledUser() {
        LoginRequest nullCreds = new LoginRequest();
        assertTrue(authService.login(nullCreds).isEmpty());

        LoginRequest wrongPass = new LoginRequest();
        wrongPass.setUsername("aline_art");
        wrongPass.setPassword("wrong");
        when(userRepo.findByUsername("aline_art")).thenReturn(Optional.of(activeArtistUser));
        assertTrue(authService.login(wrongPass).isEmpty());

        activeArtistUser.setEnabled(false);
        LoginRequest disabledReq = new LoginRequest();
        disabledReq.setUsername("aline_art");
        disabledReq.setPassword("secret123");
        assertTrue(authService.login(disabledReq).isEmpty());
    }
}