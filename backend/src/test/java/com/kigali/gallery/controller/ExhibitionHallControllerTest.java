package com.kigali.gallery.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

import com.kigali.gallery.model.ExhibitionHall;
import com.kigali.gallery.security.JwtAuthFilter;
import com.kigali.gallery.security.JwtService;
import com.kigali.gallery.security.UserRepository;
import com.kigali.gallery.service.CuratorService;
import com.kigali.gallery.service.ExhibitionHallService;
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

@WebMvcTest(ExhibitionHallController.class)
@AutoConfigureMockMvc(addFilters = false)
class ExhibitionHallControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @MockitoBean
        private CuratorService curatorServ;

        @MockitoBean
        private JwtService jwtService;

        @MockitoBean
        private UserRepository userRepo;

        @MockitoBean
        private ExhibitionHallService exhibitionHallServ;

    @Test
    void hallEndpointsReturnExpectedStatuses() throws Exception {
        UUID id = UUID.randomUUID();
        ExhibitionHall hall = new ExhibitionHall();
        hall.setId(id);
        hall.setName("Main Hall");
        hall.setHallNumber(1);

        when(exhibitionHallServ.saveExhibitionHall(any(ExhibitionHall.class)))
                .thenReturn("Exhibition hall saved successfully");
        when(exhibitionHallServ.findAllExhibitionHalls()).thenReturn(List.of(hall));
        when(exhibitionHallServ.getExhibitionHallById(id)).thenReturn(Optional.of(hall));
        when(exhibitionHallServ.updateExhibitionHall(eq(id), any(ExhibitionHall.class)))
                .thenReturn("Exhibition hall updated successfully");
        when(exhibitionHallServ.deleteExhibitionHall(id)).thenReturn("Exhibition hall deleted successfully");
        when(exhibitionHallServ.findFreeExhibitionHalls()).thenReturn(List.of(hall));

        mockMvc.perform(post("/api/exhibition-halls/save")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Main Hall\",\"hallNumber\":1}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/exhibition-halls/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Main Hall"));

        mockMvc.perform(get("/api/exhibition-halls/{id}", id)).andExpect(status().isOk());
        mockMvc.perform(get("/api/exhibition-halls/{id}", UUID.randomUUID())).andExpect(status().isNotFound());

        mockMvc.perform(put("/api/exhibition-halls/update/{id}", id)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Updated Hall\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/exhibition-halls/delete/{id}", id).with(csrf()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/exhibition-halls/free")).andExpect(status().isOk());
    }
}