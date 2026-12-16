package com.kigali.gallery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kigali.gallery.model.ExhibitionHall;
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
class ExhibitionHallServiceTest {

    @Mock
    private ExhibitionHallRepository exhibitionHallRepo;

    @InjectMocks
    private ExhibitionHallService exhibitionHallService;

    @Test
    void saveFindAndGetByIdWork() {
        UUID id = UUID.randomUUID();
        ExhibitionHall hall = new ExhibitionHall();
        hall.setId(id);
        hall.setHallNumber(1);
        hall.setName("Main Hall");

        when(exhibitionHallRepo.findAll()).thenReturn(List.of(hall));
        when(exhibitionHallRepo.findById(id)).thenReturn(Optional.of(hall));

        assertEquals("Exhibition hall saved successfully", exhibitionHallService.saveExhibitionHall(hall));
        assertEquals(1, exhibitionHallService.findAllExhibitionHalls().size());
        assertTrue(exhibitionHallService.getExhibitionHallById(id).isPresent());
        verify(exhibitionHallRepo).save(hall);
    }

    @Test
    void updateHallUpdatesNonNullNameAndPositiveHallNumber() {
        UUID id = UUID.randomUUID();
        ExhibitionHall existing = new ExhibitionHall();
        existing.setId(id);
        existing.setName("Old Hall");
        existing.setHallNumber(2);

        ExhibitionHall patch = new ExhibitionHall();
        patch.setName("Kigali Hall");
        patch.setHallNumber(-1);

        when(exhibitionHallRepo.findById(id)).thenReturn(Optional.of(existing));

        assertEquals("Exhibition hall updated successfully", exhibitionHallService.updateExhibitionHall(id, patch));
        assertEquals("Kigali Hall", existing.getName());
        assertEquals(2, existing.getHallNumber());
        verify(exhibitionHallRepo).save(existing);
    }

    @Test
    void deleteAndFindFreeHallsWork() {
        UUID id = UUID.randomUUID();
        ExhibitionHall freeHall = new ExhibitionHall();
        freeHall.setName("Free Hall");

        when(exhibitionHallRepo.existsById(id)).thenReturn(true);
        when(exhibitionHallRepo.findFreeExhibitionHalls()).thenReturn(List.of(freeHall));

        assertEquals("Exhibition hall deleted successfully", exhibitionHallService.deleteExhibitionHall(id));
        assertEquals(1, exhibitionHallService.findFreeExhibitionHalls().size());
        verify(exhibitionHallRepo).deleteById(id);
    }
}