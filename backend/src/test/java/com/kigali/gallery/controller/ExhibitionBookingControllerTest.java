package com.kigali.gallery.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

import com.kigali.gallery.model.BookingStatus;
import com.kigali.gallery.model.ExhibitionBooking;
import com.kigali.gallery.security.JwtAuthFilter;
import com.kigali.gallery.security.JwtService;
import com.kigali.gallery.security.UserRepository;
import com.kigali.gallery.service.CuratorService;
import com.kigali.gallery.service.ExhibitionBookingService;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ExhibitionBookingController.class)
@AutoConfigureMockMvc(addFilters = false)
class ExhibitionBookingControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @MockitoBean
        private JwtService jwtService;

        @MockitoBean
        private UserRepository userRepo;
        
        @MockitoBean
        private ExhibitionBookingService exhibitionBookingServ;

    @Test
    void saveUpdateStatusAndDeleteWork() throws Exception {
        UUID id = UUID.randomUUID();
        ExhibitionBooking booking = new ExhibitionBooking();
        booking.setId(id);
        booking.setTheme("Kigali Light");

        when(exhibitionBookingServ.saveExhibitionBooking(any(ExhibitionBooking.class)))
                .thenReturn("Exhibition booking saved successfully")
                .thenReturn("Curator already hosts an exhibition on that date");
        when(exhibitionBookingServ.findAllExhibitionBookings()).thenReturn(List.of(booking));
        when(exhibitionBookingServ.getExhibitionBookingById(id)).thenReturn(Optional.of(booking));
        when(exhibitionBookingServ.updateExhibitionBooking(eq(id), any(ExhibitionBooking.class)))
                .thenReturn("Exhibition booking updated successfully");
        when(exhibitionBookingServ.updateBookingStatus(id, BookingStatus.ACCEPTED))
                .thenReturn("Exhibition booking status updated successfully")
                .thenReturn("Cannot change status from ACCEPTED to PROPOSED");
        when(exhibitionBookingServ.deleteExhibitionBooking(id))
                .thenReturn("Exhibition booking deleted successfully");

        mockMvc.perform(post("/api/exhibition-bookings/save")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"theme\":\"Kigali Light\",\"exhibitionDate\":\"2027-05-10\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/exhibition-bookings/save")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"theme\":\"Kigali Light\",\"exhibitionDate\":\"2027-05-10\"}"))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/exhibition-bookings/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].theme").value("Kigali Light"));

        mockMvc.perform(get("/api/exhibition-bookings/{id}", id)).andExpect(status().isOk());
        mockMvc.perform(get("/api/exhibition-bookings/{id}", UUID.randomUUID())).andExpect(status().isNotFound());

        mockMvc.perform(put("/api/exhibition-bookings/update/{id}", id)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"theme\":\"Updated\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/exhibition-bookings/{id}/status", id)
                .with(csrf())
                .param("status", "ACCEPTED"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/exhibition-bookings/{id}/status", id)
                .with(csrf())
                .param("status", "ACCEPTED"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/api/exhibition-bookings/delete/{id}", id).with(csrf()))
                .andExpect(status().isOk());
    }

    @Test
    void filterStatsCancelDayAndPageEndpointsWork() throws Exception {
        UUID curatorId = UUID.randomUUID();
        LocalDate start = LocalDate.of(2027, 1, 1);
        LocalDate end = LocalDate.of(2027, 1, 31);
        ExhibitionBooking booking = new ExhibitionBooking();

        when(exhibitionBookingServ.findBookingsByStatus(BookingStatus.PROPOSED)).thenReturn(List.of(booking));
        when(exhibitionBookingServ.findBookingsBetweenDates(start, end)).thenReturn(List.of(booking));
        when(exhibitionBookingServ.getBookingStatsByStatus()).thenReturn(List.<Object[]>of());
        when(exhibitionBookingServ.cancelDayForCurator(curatorId, start)).thenReturn("1 exhibition bookings cancelled");
        when(exhibitionBookingServ.getBookingsPaginated(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(booking)));

        mockMvc.perform(get("/api/exhibition-bookings/by-status").param("status", "PROPOSED"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/exhibition-bookings/between")
                .param("start", "2027-01-01")
                .param("end", "2027-01-31"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/exhibition-bookings/stats/by-status"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/exhibition-bookings/cancel-day")
                .with(csrf())
                .param("curatorId", curatorId.toString())
                .param("date", "2027-01-01"))
                .andExpect(status().isOk())
                .andExpect(content().string("1 exhibition bookings cancelled"));

        mockMvc.perform(get("/api/exhibition-bookings/page"))
                .andExpect(status().isOk());
    }
}

