package com.kigali.gallery.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kigali.gallery.model.Artist;
import com.kigali.gallery.model.Curator;
import com.kigali.gallery.repository.ArtistRepository;
import com.kigali.gallery.repository.CuratorRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepo;

    @Mock
    private ArtistRepository artistRepo;

    @Mock
    private CuratorRepository curatorRepo;

    @InjectMocks
    private UserService userService;

    @Test
    void saveUserValidatesFieldsAndLinksRoleEntities() {
        UserRequest missingUsername = new UserRequest();
        assertEquals("Username is required", userService.saveUser(missingUsername));

        UserRequest duplicate = new UserRequest();
        duplicate.setUsername("admin");
        when(userRepo.existsByUsername("admin")).thenReturn(true);
        assertEquals("Username already exists", userService.saveUser(duplicate));

        UserRequest missingPassword = new UserRequest();
        missingPassword.setUsername("newuser");
        assertEquals("Password is required", userService.saveUser(missingPassword));

        UserRequest missingRole = new UserRequest();
        missingRole.setUsername("newuser");
        missingRole.setPassword("pass123");
        assertEquals("Role is required", userService.saveUser(missingRole));

        UUID artistId = UUID.randomUUID();
        Artist artist = new Artist();
        artist.setId(artistId);
        when(artistRepo.findById(artistId)).thenReturn(Optional.of(artist));

        UserRequest validArtistUser = new UserRequest();
        validArtistUser.setUsername("artist1");
        validArtistUser.setPassword("pass123");
        validArtistUser.setRole(Role.ARTIST);
        validArtistUser.setArtistId(artistId);

        assertEquals("User saved successfully", userService.saveUser(validArtistUser));
        verify(userRepo).save(any(User.class));
    }

    @Test
    void saveUserRejectsUnlinkedArtistOrCurator() {
        UserRequest unlinkedCurator = new UserRequest();
        unlinkedCurator.setUsername("cur1");
        unlinkedCurator.setPassword("pass123");
        unlinkedCurator.setRole(Role.CURATOR);

        assertEquals("A curator user must be linked to an existing curator",
                userService.saveUser(unlinkedCurator));
        verify(userRepo, never()).save(any());

        UUID curatorId = UUID.randomUUID();
        Curator curator = new Curator();
        curator.setId(curatorId);
        when(curatorRepo.findById(curatorId)).thenReturn(Optional.of(curator));
        unlinkedCurator.setCuratorId(curatorId);

        assertEquals("User saved successfully", userService.saveUser(unlinkedCurator));
    }

    @Test
    void findUpdateAndDeleteUserWork() {
        UUID id = UUID.randomUUID();
        User existing = new User();
        existing.setId(id);
        existing.setUsername("admin");
        existing.setRole(Role.ADMIN);

        UserRequest updateReq = new UserRequest();
        updateReq.setUsername("admin");
        updateReq.setPassword("newpass");

        when(userRepo.findById(id)).thenReturn(Optional.of(existing));
        when(userRepo.findAll()).thenReturn(List.of(existing));
        when(userRepo.existsById(id)).thenReturn(true);

        assertEquals("User updated successfully", userService.updateUser(id, updateReq));
        assertEquals(1, userService.findAllUsers().size());
        assertTrue(userService.getUserById(id).isPresent());
        assertEquals("User deleted successfully", userService.deleteUser(id));
        verify(userRepo).deleteById(id);
    }
}