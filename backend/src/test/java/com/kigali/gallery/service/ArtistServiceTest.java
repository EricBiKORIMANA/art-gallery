package com.kigali.gallery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kigali.gallery.model.Artist;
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
class ArtistServiceTest {

    @Mock
    private ArtistRepository artistRepo;

    @Mock
    private CuratorRepository curatorRepo;

    @InjectMocks
    private ArtistService artistService;

    @Test
    void saveArtistGeneratesCodeWhenNull() {
        Artist artist = new Artist();
        artist.setFirstName("Aline");
        when(artistRepo.count()).thenReturn(0L);
        when(artistRepo.existsByArtistCode("ART-0001")).thenReturn(false);

        String result = artistService.saveArtist(artist);

        assertEquals("Artist saved successfully", result);
        assertEquals("ART-0001", artist.getArtistCode());
        verify(artistRepo).save(artist);
    }

    @Test
    void saveArtistKeepsExistingCodeWhenProvided() {
        Artist artist = new Artist();
        artist.setArtistCode("ART-9999");

        String result = artistService.saveArtist(artist);

        assertEquals("Artist saved successfully", result);
        assertEquals("ART-9999", artist.getArtistCode());
        verify(artistRepo, never()).count();
        verify(artistRepo).save(artist);
    }

    @Test
    void generateArtistCodeSkipsAlreadyExistingCodes() {
        when(artistRepo.count()).thenReturn(1L);
        when(artistRepo.existsByArtistCode("ART-0002")).thenReturn(true);
        when(artistRepo.existsByArtistCode("ART-0003")).thenReturn(false);

        String code = artistService.generateArtistCode();

        assertEquals("ART-0003", code);
    }

    @Test
    void getAllAndByIdDelegateToRepository() {
        UUID id = UUID.randomUUID();
        Artist artist = new Artist();
        artist.setId(id);
        when(artistRepo.findAll()).thenReturn(List.of(artist));
        when(artistRepo.findById(id)).thenReturn(Optional.of(artist));

        assertEquals(1, artistService.getAllArtists().size());
        assertTrue(artistService.getArtistById(id).isPresent());
    }

    @Test
    void updateArtistReturnsNotFoundWhenMissing() {
        UUID id = UUID.randomUUID();
        when(artistRepo.findById(id)).thenReturn(Optional.empty());

        String result = artistService.updateArtist(id, new Artist());

        assertEquals("The artist with that id does not exist", result);
        verify(artistRepo, never()).save(org.mockito.ArgumentMatchers.any());
    }

    @Test
    void updateArtistUpdatesNonNullFields() {
        UUID id = UUID.randomUUID();
        Artist existing = new Artist();
        existing.setId(id);
        existing.setFirstName("Old");
        existing.setLastName("Name");
        existing.setArtistCode("ART-0001");
        existing.setEmail("old@example.com");
        existing.setPhone("111");

        Artist patch = new Artist();
        patch.setFirstName("New");
        patch.setEmail("new@example.com");

        when(artistRepo.findById(id)).thenReturn(Optional.of(existing));

        String result = artistService.updateArtist(id, patch);

        assertEquals("Artist updated successfully", result);
        assertEquals("New", existing.getFirstName());
        assertEquals("Name", existing.getLastName());
        assertEquals("ART-0001", existing.getArtistCode());
        assertEquals("new@example.com", existing.getEmail());
        assertEquals("111", existing.getPhone());
        verify(artistRepo).save(existing);
    }

    @Test
    void deleteArtistHandlesMissingAndExistingIds() {
        UUID missingId = UUID.randomUUID();
        UUID existingId = UUID.randomUUID();
        when(artistRepo.existsById(missingId)).thenReturn(false);
        when(artistRepo.existsById(existingId)).thenReturn(true);

        assertEquals("The artist with that id does not exist", artistService.deleteArtist(missingId));
        assertEquals("Artist deleted successfully", artistService.deleteArtist(existingId));
        verify(artistRepo).deleteById(existingId);
    }

    @Test
    void queryHelpersHandleLastNameAndCuratorLookup() {
        UUID curatorId = UUID.randomUUID();
        UUID missingCuratorId = UUID.randomUUID();
        Artist artist = new Artist();
        when(artistRepo.findByLastNameIgnoreCaseOrderByFirstNameAsc("Uwimana"))
                .thenReturn(List.of(artist));
        when(curatorRepo.existsById(missingCuratorId)).thenReturn(false);
        when(curatorRepo.existsById(curatorId)).thenReturn(true);
        when(artistRepo.findArtistsByCuratorId(curatorId)).thenReturn(List.of(artist));

        assertEquals(1, artistService.findArtistsByLastName("Uwimana").size());
        assertNull(artistService.findArtistsByCuratorId(missingCuratorId));
        assertEquals(1, artistService.findArtistsByCuratorId(curatorId).size());
    }
}