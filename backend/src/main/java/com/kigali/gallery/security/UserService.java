package com.kigali.gallery.security;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.kigali.gallery.model.Artist;
import com.kigali.gallery.model.Curator;
import com.kigali.gallery.repository.ArtistRepository;
import com.kigali.gallery.repository.CuratorRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private ArtistRepository artistRepo;

    @Autowired
    private CuratorRepository curatorRepo;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public String saveUser(UserRequest req) {
        if (req.getUsername() == null || req.getUsername().isBlank()) {
            return "Username is required";
        }
        if (userRepo.existsByUsername(req.getUsername())) {
            return "Username already exists";
        }
        if (req.getPassword() == null || req.getPassword().isBlank()) {
            return "Password is required";
        }
        if (req.getRole() == null) {
            return "Role is required";
        }
        User user = new User();
        user.setUsername(req.getUsername());
        user.setPasswordHash(encoder.encode(req.getPassword()));
        String linkError = applyRoleAndLinks(user, req);
        if (linkError != null) {
            return linkError;
        }
        userRepo.save(user);
        return "User saved successfully";
    }

    public List<User> findAllUsers() {
        return userRepo.findAll();
    }

    public Optional<User> getUserById(UUID id) {
        return userRepo.findById(id);
    }

    public String updateUser(UUID id, UserRequest req) {
        Optional<User> existing = userRepo.findById(id);
        if (existing.isEmpty()) {
            return "The user with that id does not exist";
        }
        User user = existing.get();
        if (req.getUsername() != null && !req.getUsername().equals(user.getUsername())) {
            if (userRepo.existsByUsername(req.getUsername())) {
                return "Username already exists";
            }
            user.setUsername(req.getUsername());
        }
        if (req.getRole() == null) {
            req.setRole(user.getRole());
        }
        String linkError = applyRoleAndLinks(user, req);
        if (linkError != null) {
            return linkError;
        }
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPasswordHash(encoder.encode(req.getPassword()));
        }
        userRepo.save(user);
        return "User updated successfully";
    }

    public String deleteUser(UUID id) {
        if (!userRepo.existsById(id)) {
            return "The user with that id does not exist";
        }
        userRepo.deleteById(id);
        return "User deleted successfully";
    }

    private String applyRoleAndLinks(User user, UserRequest req) {
        user.setRole(req.getRole());
        user.setEnabled(req.isEnabled());
        user.setArtist(null);
        user.setCurator(null);
        if (req.getRole() == Role.ARTIST) {
            Optional<Artist> artist = req.getArtistId() == null ? Optional.empty()
                    : artistRepo.findById(req.getArtistId());
            if (artist.isEmpty()) {
                return "An artist user must be linked to an existing artist";
            }
            user.setArtist(artist.get());
        }
        if (req.getRole() == Role.CURATOR) {
            Optional<Curator> curator = req.getCuratorId() == null ? Optional.empty()
                    : curatorRepo.findById(req.getCuratorId());
            if (curator.isEmpty()) {
                return "A curator user must be linked to an existing curator";
            }
            user.setCurator(curator.get());
        }
        return null;
    }
}