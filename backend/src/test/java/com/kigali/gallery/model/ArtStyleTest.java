package com.kigali.gallery.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class ArtStyleTest {

    @Test
    void initializesEmptyCuratorsListAndUpdatesFields() {
        ArtStyle style = new ArtStyle();
        assertNotNull(style.getCurators());
        assertTrue(style.getCurators().isEmpty());

        UUID id = UUID.randomUUID();
        Curator curator = new Curator();
        curator.setFirstName("Eric");

        style.setId(id);
        style.setName("Contemporary");
        style.setCurators(List.of(curator));

        assertEquals(id, style.getId());
        assertEquals("Contemporary", style.getName());
        assertEquals(1, style.getCurators().size());
        assertEquals("Eric", style.getCurators().get(0).getFirstName());
    }
}