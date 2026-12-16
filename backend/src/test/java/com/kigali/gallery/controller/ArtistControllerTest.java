package com.kigali.gallery.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

import com.kigali.gallery.model.Artist;
import com.kigali.gallery.security.JwtAuthFilter;
import com.kigali.gallery.security.JwtService;
import com.kigali.gallery.security.UserRepository;
import com.kigali.gallery.service.ArtistService;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ArtistController.class)
@AutoConfigureMockMvc(addFilters = false)
class ArtistControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @MockitoBean
        private ArtistService artistServ;

        @MockitoBean
        private JwtService jwtService;

        @MockitoBean
        private UserRepository userRepo;

    @Test
    void saveArtistReturnsCreatedOrConflict() throws Exception {
        when(artistServ.saveArtist(any(Artist.class)))
                .thenReturn("Artist saved successfully")
                .thenReturn("Duplicate code");

        String body = "{\"firstName\":\"Aline\",\"lastName\":\"Uwimana\"}";

        mockMvc.perform(post("/api/artists/save")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isCreated())
                .andExpect(content().string("Artist saved successfully"));

        mockMvc.perform(post("/api/artists/save")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isConflict())
                .andExpect(content().string("Failed to save art style"));
    }

    @Test
    void getAllByIdUpdateDeleteAndQueriesWork() throws Exception {
        UUID id = UUID.randomUUID();
        UUID curatorId = UUID.randomUUID();
        Artist artist = new Artist();
        artist.setId(id);
        artist.setFirstName("Aline");
        artist.setArtistCode("ART-0001");

        when(artistServ.getAllArtists()).thenReturn(List.of(artist));
        when(artistServ.getArtistById(id)).thenReturn(Optional.of(artist));
        when(artistServ.updateArtist(eq(id), any(Artist.class))).thenReturn("Artist updated successfully");
        when(artistServ.deleteArtist(id)).thenReturn("Artist deleted successfully");
        when(artistServ.findArtistsByLastName("Uwimana")).thenReturn(List.of(artist));
        when(artistServ.findArtistsByCuratorId(curatorId)).thenReturn(List.of(artist));

        mockMvc.perform(get("/api/artists/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].firstName").value("Aline"));

        mockMvc.perform(get("/api/artists/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.artistCode").value("ART-0001"));

        mockMvc.perform(get("/api/artists/{id}", UUID.randomUUID()))
                .andExpect(status().isNotFound());

        mockMvc.perform(put("/api/artists/update/{id}", id)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"Updated\"}"))
                .andExpect(status().isOk())
                .andExpect(content().string("Artist updated successfully"));

        mockMvc.perform(delete("/api/artists/delete/{id}", id).with(csrf()))
                .andExpect(status().isOk())
                .andExpect(content().string("Artist deleted successfully"));

        mockMvc.perform(get("/api/artists/by-last-name").param("lastName", "Uwimana"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/artists/of-curator/{curatorId}", curatorId))
                .andExpect(status().isOk());

        when(artistServ.findArtistsByCuratorId(curatorId)).thenReturn(null);
        mockMvc.perform(get("/api/artists/of-curator/{curatorId}", curatorId))
                .andExpect(status().isNotFound());
    }
}