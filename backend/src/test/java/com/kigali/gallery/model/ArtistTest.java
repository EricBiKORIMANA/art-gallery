package com.kigali.gallery.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class ArtistTest {

    @Test
    void gettersAndSettersWorkAsExpected() {
        Artist artist = new Artist();
        UUID id = UUID.randomUUID();

        assertNull(artist.getId());

        artist.setId(id);
        artist.setFirstName("Aline");
        artist.setLastName("Uwimana");
        artist.setArtistCode("ART-001");
        artist.setEmail("aline@example.com");
        artist.setPhone("+250788000111");

        assertEquals(id, artist.getId());
        assertEquals("Aline", artist.getFirstName());
        assertEquals("Uwimana", artist.getLastName());
        assertEquals("ART-001", artist.getArtistCode());
        assertEquals("aline@example.com", artist.getEmail());
        assertEquals("+250788000111", artist.getPhone());
    }
}