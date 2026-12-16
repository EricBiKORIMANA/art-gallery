package com.kigali.gallery.model;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class ExhibitionBookingTest {

    @Test
    void setsBookingDetailsStatusAndRelations() {
        ExhibitionBooking booking = new ExhibitionBooking();
        UUID id = UUID.randomUUID();
        LocalDate date = LocalDate.of(2026, 12, 20);

        Artist artist = new Artist();
        artist.setArtistCode("ART-010");

        Curator curator = new Curator();
        curator.setEmail("curator@gallery.rw");

        booking.setId(id);
        booking.setExhibitionDate(date);
        booking.setStatus(BookingStatus.PROPOSED);
        booking.setTheme("Kigali Light");
        booking.setArtist(artist);
        booking.setCurator(curator);

        assertEquals(id, booking.getId());
        assertEquals(date, booking.getExhibitionDate());
        assertEquals(BookingStatus.PROPOSED, booking.getStatus());
        assertEquals("Kigali Light", booking.getTheme());
        assertEquals(artist, booking.getArtist());
        assertEquals(curator, booking.getCurator());
    }
}