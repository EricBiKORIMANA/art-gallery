package com.kigali.gallery.security;

import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private JwtService jwtService;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public Optional<LoginResponse> login(LoginRequest request) {
        if (request.getUsername() == null || request.getPassword() == null) {
            return Optional.empty();
        }
        Optional<User> found = userRepo.findByUsername(request.getUsername().trim());
        if (found.isEmpty()) {
            return Optional.empty();
        }
        User user = found.get();
        if (!user.isEnabled() || !encoder.matches(request.getPassword(), user.getPasswordHash())) {
            return Optional.empty();
        }
        String artistCode = user.getArtist() != null ? user.getArtist().getArtistCode() : null;
        UUID curatorId = user.getCurator() != null ? user.getCurator().getId() : null;
        return Optional.of(new LoginResponse(
                jwtService.generateToken(user), user.getUsername(), user.getRole(), artistCode, curatorId));
    }
}