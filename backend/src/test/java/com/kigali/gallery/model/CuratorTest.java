package com.kigali.gallery.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class CuratorTest {

    @Test
    void initializesArtStylesListAndSetsAssociations() {
        Curator curator = new Curator();
        assertNotNull(curator.getArtStyles());
        assertTrue(curator.getArtStyles().isEmpty());

        UUID id = UUID.randomUUID();
        ExhibitionHall hall = new ExhibitionHall();
        hall.setName("Main Hall");
        hall.setHallNumber(1);

        ArtStyle style = new ArtStyle();
        style.setName("Sculpture");

        curator.setId(id);
        curator.setFirstName("Jean");
        curator.setLastName("Mugisha");
        curator.setEmail("jean@gallery.rw");
        curator.setExhibitionHall(hall);
        curator.setArtStyles(List.of(style));

        assertEquals(id, curator.getId());
        assertEquals("Jean", curator.getFirstName());
        assertEquals("Mugisha", curator.getLastName());
        assertEquals("jean@gallery.rw", curator.getEmail());
        assertEquals(hall, curator.getExhibitionHall());
        assertEquals(List.of(style), curator.getArtStyles());
    }
}