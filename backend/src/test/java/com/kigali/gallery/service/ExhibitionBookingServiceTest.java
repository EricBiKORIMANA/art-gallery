package com.kigali.gallery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kigali.gallery.model.Artist;
import com.kigali.gallery.model.BookingStatus;
import com.kigali.gallery.model.Curator;
import com.kigali.gallery.model.ExhibitionBooking;
import com.kigali.gallery.repository.ArtistRepository;
import com.kigali.gallery.repository.CuratorRepository;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

@ExtendWith(MockitoExtension.class)
class ExhibitionBookingServiceTest {

    @Mock
    private ExhibitionBookingRepository exhibitionBookingRepo;

    @Mock
    private ArtistRepository artistRepo;

    @Mock
    private CuratorRepository curatorRepo;

    @Mock
    private DisplayedArtworkRepository displayedArtworkRepo;

    @InjectMocks
    private ExhibitionBookingService bookingService;

    @Test
    void saveExhibitionBookingValidatesDateConflictAndSetsProposed() {
        ExhibitionBooking missingDate = new ExhibitionBooking();
        assertEquals("Exhibition date is required", bookingService.saveExhibitionBooking(missingDate));

        ExhibitionBooking pastBooking = new ExhibitionBooking();
        pastBooking.setExhibitionDate(LocalDate.now().minusDays(1));
        assertEquals("Exhibition booking date cannot be in the past",
                bookingService.saveExhibitionBooking(pastBooking));

        UUID artistId = UUID.randomUUID();
        UUID curatorId = UUID.randomUUID();
        LocalDate futureDate = LocalDate.now().plusDays(10);

        Artist artist = new Artist();
        artist.setId(artistId);
        Curator curator = new Curator();
        curator.setId(curatorId);

        Artist artistRef = new Artist();
        artistRef.setId(artistId);
        Curator curatorRef = new Curator();
        curatorRef.setId(curatorId);

        ExhibitionBooking booking = new ExhibitionBooking();
        booking.setExhibitionDate(futureDate);
        booking.setArtist(artistRef);
        booking.setCurator(curatorRef);

        when(artistRepo.findById(artistId)).thenReturn(Optional.of(artist));
        when(curatorRepo.findById(curatorId)).thenReturn(Optional.of(curator));
        when(exhibitionBookingRepo.existsByCuratorIdAndExhibitionDateAndStatusNot(
                curatorId, futureDate, BookingStatus.DECLINED)).thenReturn(true);

        assertEquals("Curator already hosts an exhibition on that date",
                bookingService.saveExhibitionBooking(booking));

        when(exhibitionBookingRepo.existsByCuratorIdAndExhibitionDateAndStatusNot(
                curatorId, futureDate, BookingStatus.DECLINED)).thenReturn(false);

        assertEquals("Exhibition booking saved successfully", bookingService.saveExhibitionBooking(booking));
        assertEquals(BookingStatus.PROPOSED, booking.getStatus());
        verify(exhibitionBookingRepo).save(booking);
    }

    @Test
    void updateBookingStatusEnforcesTransitions() {
        UUID id = UUID.randomUUID();
        ExhibitionBooking booking = new ExhibitionBooking();
        booking.setId(id);
        booking.setStatus(BookingStatus.PROPOSED);
        when(exhibitionBookingRepo.findById(id)).thenReturn(Optional.of(booking));

        assertEquals("Cannot change status from PROPOSED to EXHIBITED",
                bookingService.updateBookingStatus(id, BookingStatus.EXHIBITED));

        assertEquals("Exhibition booking status updated successfully",
                bookingService.updateBookingStatus(id, BookingStatus.ACCEPTED));
        assertEquals(BookingStatus.ACCEPTED, booking.getStatus());
    }

    @Test
    void deleteExhibitionBookingBlocksWhenArtworksExist() {
        UUID id = UUID.randomUUID();
        when(exhibitionBookingRepo.existsById(id)).thenReturn(true);
        when(displayedArtworkRepo.existsByExhibitionBookingId(id)).thenReturn(true);

        assertEquals("That exhibition booking has displayed artworks, delete them first",
                bookingService.deleteExhibitionBooking(id));
        verify(exhibitionBookingRepo, never()).deleteById(any());

        when(displayedArtworkRepo.existsByExhibitionBookingId(id)).thenReturn(false);
        assertEquals("Exhibition booking deleted successfully", bookingService.deleteExhibitionBooking(id));
        verify(exhibitionBookingRepo).deleteById(id);
    }

    @Test
    void queriesCancelDayAndPaginationDelegateToRepository() {
        UUID curatorId = UUID.randomUUID();
        LocalDate date = LocalDate.of(2026, 12, 25);
        ExhibitionBooking booking = new ExhibitionBooking();
        PageRequest pageable = PageRequest.of(0, 5);
        Page<ExhibitionBooking> page = new PageImpl<>(List.of(booking));

        when(exhibitionBookingRepo.findAll()).thenReturn(List.of(booking));
        when(exhibitionBookingRepo.findById(curatorId)).thenReturn(Optional.of(booking));
        when(exhibitionBookingRepo.findByStatusOrderByExhibitionDateAsc(BookingStatus.PROPOSED))
                .thenReturn(List.of(booking));
        when(exhibitionBookingRepo.findByExhibitionDateBetweenOrderByExhibitionDateAsc(date, date.plusDays(1)))
                .thenReturn(List.of(booking));
        when(exhibitionBookingRepo.cancelBookingsForCuratorOnDate(
                curatorId, date, BookingStatus.DECLINED, BookingStatus.EXHIBITED)).thenReturn(2);
        when(exhibitionBookingRepo.findAll(pageable)).thenReturn(page);

        assertEquals(1, bookingService.findAllExhibitionBookings().size());
        assertTrue(bookingService.getExhibitionBookingById(curatorId).isPresent());
        assertEquals(1, bookingService.findBookingsByStatus(BookingStatus.PROPOSED).size());
        assertEquals(1, bookingService.findBookingsBetweenDates(date, date.plusDays(1)).size());
        assertEquals("2 exhibition bookings cancelled", bookingService.cancelDayForCurator(curatorId, date));
        assertEquals(1, bookingService.getBookingsPaginated(pageable).getTotalElements());
    }
}