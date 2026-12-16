package com.kigali.gallery.model;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class ExhibitionHallTest {

    @Test
    void gettersAndSettersWorkAsExpected() {
        ExhibitionHall hall = new ExhibitionHall();
        UUID id = UUID.randomUUID();

        hall.setId(id);
        hall.setHallNumber(2);
        hall.setName("East Wing");

        assertEquals(id, hall.getId());
        assertEquals(2, hall.getHallNumber());
        assertEquals("East Wing", hall.getName());
    }
}