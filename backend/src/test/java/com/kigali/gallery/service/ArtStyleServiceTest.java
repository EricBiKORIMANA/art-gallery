package com.kigali.gallery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kigali.gallery.model.ArtStyle;
import com.kigali.gallery.repository.ArtStyleRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ArtStyleServiceTest {

    @Mock
    private ArtStyleRepository artStyleRepo;

    @InjectMocks
    private ArtStyleService artStyleService;

    @Test
    void saveFindAndGetByIdWork() {
        UUID id = UUID.randomUUID();
        ArtStyle style = new ArtStyle();
        style.setId(id);
        style.setName("Abstract");
        when(artStyleRepo.findAll()).thenReturn(List.of(style));
        when(artStyleRepo.findById(id)).thenReturn(Optional.of(style));

        assertEquals("Art style saved successfully", artStyleService.saveArtStyle(style));
        assertEquals(1, artStyleService.findAllArtStyles().size());
        assertTrue(artStyleService.getArtStyleById(id).isPresent());
        verify(artStyleRepo).save(style);
    }

    @Test
    void updateArtStyleHandlesFoundAndMissing() {
        UUID id = UUID.randomUUID();
        ArtStyle existing = new ArtStyle();
        existing.setId(id);
        existing.setName("Old Style");

        ArtStyle updated = new ArtStyle();
        updated.setName("New Style");

        when(artStyleRepo.findById(id)).thenReturn(Optional.of(existing));

        assertEquals("Art style updated successfully", artStyleService.updateArtStyle(id, updated));
        assertEquals("New Style", existing.getName());
        verify(artStyleRepo, times(1)).save(existing);

        UUID missingId = UUID.randomUUID();
        when(artStyleRepo.findById(missingId)).thenReturn(Optional.empty());
        assertEquals("The art style with that id does not exist", artStyleService.updateArtStyle(missingId, updated));
        verify(artStyleRepo, times(1)).save(any());
    }

    @Test
    void deleteAndFindUnusedArtStylesWork() {
        UUID id = UUID.randomUUID();
        UUID missingId = UUID.randomUUID();
        ArtStyle unused = new ArtStyle();
        unused.setName("Minimalism");

        when(artStyleRepo.existsById(id)).thenReturn(true);
        when(artStyleRepo.existsById(missingId)).thenReturn(false);
        when(artStyleRepo.findUnusedArtStyles()).thenReturn(List.of(unused));

        assertEquals("Art style deleted successfully", artStyleService.deleteArtStyle(id));
        assertEquals("The art style with that id does not exist", artStyleService.deleteArtStyle(missingId));
        assertEquals(1, artStyleService.findUnusedArtStyles().size());
        verify(artStyleRepo).deleteById(id);
    }
}