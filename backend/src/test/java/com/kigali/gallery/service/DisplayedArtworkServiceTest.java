package com.kigali.gallery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kigali.gallery.model.BookingStatus;
import com.kigali.gallery.model.DisplayedArtwork;
import com.kigali.gallery.model.ExhibitionBooking;
import com.kigali.gallery.repository.DisplayedArtworkRepository;
import com.kigali.gallery.repository.ExhibitionBookingRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class DisplayedArtworkServiceTest {

    @Mock
    private DisplayedArtworkRepository displayedArtworkRepo;

    @Mock
    private ExhibitionBookingRepository exhibitionBookingRepo;

    @InjectMocks
    private DisplayedArtworkService displayedArtworkService;

    @Test
    void saveDisplayedArtworkReturnsNotFoundWhenBookingMissing() {
        UUID bookingId = UUID.randomUUID();
        when(exhibitionBookingRepo.findById(bookingId)).thenReturn(Optional.empty());

        String result = displayedArtworkService.saveDisplayedArtwork(bookingId, new DisplayedArtwork());

        assertEquals("The exhibition booking with that id does not exist", result);
        verify(displayedArtworkRepo, never()).save(any());
    }

    @Test
    void saveDisplayedArtworkRejectsNonExhibitedBooking() {
        UUID bookingId = UUID.randomUUID();
        ExhibitionBooking booking = new ExhibitionBooking();
        booking.setId(bookingId);
        booking.setStatus(BookingStatus.ACCEPTED);

        when(exhibitionBookingRepo.findById(bookingId)).thenReturn(Optional.of(booking));

        String result = displayedArtworkService.saveDisplayedArtwork(bookingId, new DisplayedArtwork());

        assertEquals("Displayed artworks are only for EXHIBITED exhibition bookings", result);
        verify(displayedArtworkRepo, never()).save(any());
    }

    @Test
    void saveDisplayedArtworkSetsCataloguedDateAndBookingWhenExhibited() {
        UUID bookingId = UUID.randomUUID();
        ExhibitionBooking booking = new ExhibitionBooking();
        booking.setId(bookingId);
        booking.setStatus(BookingStatus.EXHIBITED);

        DisplayedArtwork artwork = new DisplayedArtwork();
        when(exhibitionBookingRepo.findById(bookingId)).thenReturn(Optional.of(booking));

        String result = displayedArtworkService.saveDisplayedArtwork(bookingId, artwork);

        assertEquals("Displayed artwork saved successfully", result);
        assertEquals(LocalDate.now(), artwork.getCataloguedDate());
        assertEquals(booking, artwork.getExhibitionBooking());
        verify(displayedArtworkRepo).save(artwork);
    }

    @Test
    void getArtworksByArtistCodeDelegatesToRepository() {
        DisplayedArtwork artwork = new DisplayedArtwork();
        when(displayedArtworkRepo.findByArtistCode("ART-0001")).thenReturn(List.of(artwork));

        List<DisplayedArtwork> result = displayedArtworkService.getArtworksByArtistCode("ART-0001");

        assertEquals(1, result.size());
        verify(displayedArtworkRepo).findByArtistCode("ART-0001");
    }

    @Test
    void deleteDisplayedArtworkHandlesMissingAndExistingIds() {
        UUID missingId = UUID.randomUUID();
        UUID existingId = UUID.randomUUID();

        when(displayedArtworkRepo.existsById(missingId)).thenReturn(false);
        when(displayedArtworkRepo.existsById(existingId)).thenReturn(true);

        assertEquals("The displayed artwork with that id does not exist",
                displayedArtworkService.deleteDisplayedArtwork(missingId));
        assertEquals("Displayed artwork deleted successfully",
                displayedArtworkService.deleteDisplayedArtwork(existingId));
        verify(displayedArtworkRepo).deleteById(existingId);
    }
}