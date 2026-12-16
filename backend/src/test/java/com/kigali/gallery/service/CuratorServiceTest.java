package com.kigali.gallery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kigali.gallery.model.ArtStyle;
import com.kigali.gallery.model.Curator;
import com.kigali.gallery.model.ExhibitionHall;
import com.kigali.gallery.repository.ArtStyleRepository;
import com.kigali.gallery.repository.CuratorRepository;
import com.kigali.gallery.repository.ExhibitionHallRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CuratorServiceTest {

    @Mock
    private CuratorRepository curatorRepo;

    @Mock
    private ArtStyleRepository artStyleRepo;

    @Mock
    private ExhibitionHallRepository exhibitionHallRepo;

    @InjectMocks
    private CuratorService curatorService;

    @Test
    void saveCuratorResolvesHallAndArtStyles() {
        UUID hallId = UUID.randomUUID();
        UUID styleId = UUID.randomUUID();

        ExhibitionHall hall = new ExhibitionHall();
        hall.setId(hallId);
        hall.setName("Main Hall");

        ArtStyle style = new ArtStyle();
        style.setId(styleId);
        style.setName("Modern");

        ExhibitionHall hallRef = new ExhibitionHall();
        hallRef.setId(hallId);
        ArtStyle styleRef = new ArtStyle();
        styleRef.setId(styleId);

        Curator curator = new Curator();
        curator.setFirstName("Claire");
        curator.setExhibitionHall(hallRef);
        curator.setArtStyles(List.of(styleRef));

        when(exhibitionHallRepo.findById(hallId)).thenReturn(Optional.of(hall));
        when(artStyleRepo.findById(styleId)).thenReturn(Optional.of(style));

        String result = curatorService.saveCurator(curator);

        assertEquals("Curator saved successfully", result);
        assertEquals(hall, curator.getExhibitionHall());
        assertEquals(List.of(style), curator.getArtStyles());
        verify(curatorRepo).save(curator);
    }

    @Test
    void saveCuratorReturnsErrorWhenHallOrArtStyleMissing() {
        UUID missingHallId = UUID.randomUUID();
        ExhibitionHall hallRef = new ExhibitionHall();
        hallRef.setId(missingHallId);
        Curator curator = new Curator();
        curator.setExhibitionHall(hallRef);
        when(exhibitionHallRepo.findById(missingHallId)).thenReturn(Optional.empty());

        assertEquals("The exhibition hall with that id does not exist", curatorService.saveCurator(curator));
        verify(curatorRepo, never()).save(any());

        UUID missingStyleId = UUID.randomUUID();
        ArtStyle styleRef = new ArtStyle();
        styleRef.setId(missingStyleId);
        Curator curatorWithMissingStyle = new Curator();
        curatorWithMissingStyle.setArtStyles(List.of(styleRef));
        when(artStyleRepo.findById(missingStyleId)).thenReturn(Optional.empty());

        assertEquals("Art style with ID does not exist", curatorService.saveCurator(curatorWithMissingStyle));
        verify(curatorRepo, never()).save(any());
    }

    @Test
    void updateDeleteAndFindCuratorsWork() {
        UUID id = UUID.randomUUID();
        Curator existing = new Curator();
        existing.setId(id);
        existing.setFirstName("Old");
        existing.setLastName("Curator");
        existing.setEmail("old@gallery.rw");

        Curator patch = new Curator();
        patch.setFirstName("Updated");

        when(curatorRepo.findById(id)).thenReturn(Optional.of(existing));
        when(curatorRepo.existsById(id)).thenReturn(true);
        when(curatorRepo.findAll()).thenReturn(List.of(existing));
        when(curatorRepo.findCuratorsByArtStyleName("Sculpture")).thenReturn(List.of(existing));

        assertEquals("Curator updated successfully", curatorService.updateCurator(id, patch));
        assertEquals("Updated", existing.getFirstName());
        assertEquals("Curator", existing.getLastName());
        assertEquals("Curator deleted successfully", curatorService.deleteCurator(id));
        assertEquals(1, curatorService.findAllCurators().size());
        assertTrue(curatorService.getCuratorById(id).isPresent());
        assertEquals(1, curatorService.findCuratorsByArtStyleName("Sculpture").size());
    }

    @Test
    void addArtStyleToCuratorHandlesNewDuplicateAndMissing() {
        UUID curatorId = UUID.randomUUID();
        UUID styleId = UUID.randomUUID();
        ArtStyle style = new ArtStyle();
        style.setId(styleId);
        Curator curator = new Curator();
        curator.setId(curatorId);

        when(curatorRepo.findById(curatorId)).thenReturn(Optional.of(curator));
        when(artStyleRepo.findById(styleId)).thenReturn(Optional.of(style));

        assertEquals("Art style added to the curator", curatorService.addArtStyleToCurator(curatorId, styleId));
        assertEquals("The curator already has that art style", curatorService.addArtStyleToCurator(curatorId, styleId));
        verify(curatorRepo, org.mockito.Mockito.times(1)).save(curator);
    }

    @Test
    void updateCuratorExhibitionHallChecksAvailability() {
        UUID curatorId = UUID.randomUUID();
        int hallNumber = 3;
        Curator curator = new Curator();
        curator.setId(curatorId);
        ExhibitionHall hall = new ExhibitionHall();
        hall.setHallNumber(hallNumber);

        when(curatorRepo.findById(curatorId)).thenReturn(Optional.of(curator));
        when(exhibitionHallRepo.findByHallNumber(hallNumber)).thenReturn(Optional.of(hall));
        when(curatorRepo.existsByExhibitionHallAndIdNot(hall, curatorId)).thenReturn(true);

        assertEquals("That exhibition hall is taken by another curator",
                curatorService.updateCuratorExhibitionHall(curatorId, hallNumber));

        when(curatorRepo.existsByExhibitionHallAndIdNot(hall, curatorId)).thenReturn(false);
        assertEquals("Exhibition hall changed successfully",
                curatorService.updateCuratorExhibitionHall(curatorId, hallNumber));
        assertEquals(hall, curator.getExhibitionHall());
    }
}