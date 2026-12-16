package com.kigali.gallery.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

import com.kigali.gallery.model.DisplayedArtwork;
import com.kigali.gallery.security.JwtAuthFilter;
import com.kigali.gallery.security.JwtService;
import com.kigali.gallery.security.UserRepository;
import com.kigali.gallery.service.CuratorService;
import com.kigali.gallery.service.DisplayedArtworkService;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(DisplayedArtworkController.class)
@AutoConfigureMockMvc(addFilters = false)
class DisplayedArtworkControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @MockitoBean
        private DisplayedArtworkService displayedArtworkServ;

        @MockitoBean
        private JwtService jwtService;

        @MockitoBean
        private UserRepository userRepo;

    @Test
    void saveGetByArtistAndDeleteWork() throws Exception {
        UUID bookingId = UUID.randomUUID();
        UUID artworkId = UUID.randomUUID();
        DisplayedArtwork artwork = new DisplayedArtwork();

        when(displayedArtworkServ.saveDisplayedArtwork(eq(bookingId), any(DisplayedArtwork.class)))
                .thenReturn("Displayed artwork saved successfully")
                .thenReturn("The exhibition booking with that id does not exist")
                .thenReturn("Displayed artworks are only for EXHIBITED exhibition bookings");
        when(displayedArtworkServ.getArtworksByArtistCode("ART-0001")).thenReturn(List.of(artwork));
        when(displayedArtworkServ.deleteDisplayedArtwork(artworkId))
                .thenReturn("Displayed artwork deleted successfully");

        String body = "{}";

        mockMvc.perform(post("/api/displayed-artworks/save")
                .with(csrf())
                .param("exhibitionBookingId", bookingId.toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/displayed-artworks/save")
                .with(csrf())
                .param("exhibitionBookingId", bookingId.toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/displayed-artworks/save")
                .with(csrf())
                .param("exhibitionBookingId", bookingId.toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/displayed-artworks/artist/{artistCode}", "ART-0001"))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/displayed-artworks/delete/{id}", artworkId).with(csrf()))
                .andExpect(status().isOk());
    }
}