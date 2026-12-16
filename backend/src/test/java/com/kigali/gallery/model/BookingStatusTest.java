package com.kigali.gallery.model;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class BookingStatusTest {

    @Test
    void containsAllExpectedStatuses() {
        assertEquals(4, BookingStatus.values().length);
        assertEquals(BookingStatus.PROPOSED, BookingStatus.valueOf("PROPOSED"));
        assertEquals(BookingStatus.ACCEPTED, BookingStatus.valueOf("ACCEPTED"));
        assertEquals(BookingStatus.EXHIBITED, BookingStatus.valueOf("EXHIBITED"));
        assertEquals(BookingStatus.DECLINED, BookingStatus.valueOf("DECLINED"));
    }
}