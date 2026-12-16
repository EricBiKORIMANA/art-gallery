package com.kigali.gallery.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kigali.gallery.model.ArtStyle;
import com.kigali.gallery.security.JwtService;
import com.kigali.gallery.security.UserRepository;
import com.kigali.gallery.service.ArtStyleService;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ArtStyleController.class)
@AutoConfigureMockMvc(addFilters = false)
class ArtStyleControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @MockitoBean
        private ArtStyleService artStyleServ;

        @MockitoBean
        private JwtService jwtService;

        @MockitoBean
        private UserRepository userRepo;

        @Test
        void endpointsReturnExpectedStatuses() throws Exception {
                UUID id = UUID.randomUUID();
                ArtStyle style = new ArtStyle();
                style.setId(id);
                style.setName("Abstract");

                when(artStyleServ.saveArtStyle(any(ArtStyle.class))).thenReturn("Art style saved successfully");
                when(artStyleServ.findAllArtStyles()).thenReturn(List.of(style));
                when(artStyleServ.getArtStyleById(id)).thenReturn(Optional.of(style));
                when(artStyleServ.updateArtStyle(eq(id), any(ArtStyle.class)))
                                .thenReturn("Art style updated successfully");
                when(artStyleServ.deleteArtStyle(id)).thenReturn("Art style deleted successfully");
                when(artStyleServ.findUnusedArtStyles()).thenReturn(List.of(style));

                mockMvc.perform(post("/api/art-styles/save")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"name\":\"Abstract\"}"))
                                .andExpect(status().isCreated());

                mockMvc.perform(get("/api/art-styles/all"))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$[0].name").value("Abstract"));

                mockMvc.perform(get("/api/art-styles/{id}", id))
                                .andExpect(status().isOk());

                mockMvc.perform(get("/api/art-styles/{id}", UUID.randomUUID()))
                                .andExpect(status().isNotFound());

                mockMvc.perform(put("/api/art-styles/update/{id}", id)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"name\":\"Modern\"}"))
                                .andExpect(status().isOk());

                mockMvc.perform(delete("/api/art-styles/delete/{id}", id))
                                .andExpect(status().isOk());

                mockMvc.perform(get("/api/art-styles/unused"))
                                .andExpect(status().isOk());
        }
}