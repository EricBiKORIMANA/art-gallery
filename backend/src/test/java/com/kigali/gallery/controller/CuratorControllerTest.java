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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

import com.kigali.gallery.model.Curator;
import com.kigali.gallery.security.JwtAuthFilter;
import com.kigali.gallery.security.JwtService;
import com.kigali.gallery.security.UserRepository;
import com.kigali.gallery.service.CuratorService;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(CuratorController.class)
@AutoConfigureMockMvc(addFilters = false)
class CuratorControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CuratorService curatorServ;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepo;

    @Test
    void saveUpdateDeleteAndQueriesWork() throws Exception {
        UUID id = UUID.randomUUID();
        Curator curator = new Curator();
        curator.setId(id);
        curator.setFirstName("Claire");

        when(curatorServ.saveCurator(any(Curator.class)))
                .thenReturn("Curator saved successfully")
                .thenReturn("Art style with ID does not exist");
        when(curatorServ.findAllCurators()).thenReturn(List.of(curator));
        when(curatorServ.getCuratorById(id)).thenReturn(Optional.of(curator));
        when(curatorServ.updateCurator(eq(id), any(Curator.class))).thenReturn("Curator updated successfully");
        when(curatorServ.deleteCurator(id)).thenReturn("Curator deleted successfully");
        when(curatorServ.findCuratorsByArtStyleName("Sculpture")).thenReturn(List.of(curator));

        mockMvc.perform(post("/api/curators/save")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"Claire\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/curators/save")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"Claire\"}"))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/curators/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].firstName").value("Claire"));

        mockMvc.perform(get("/api/curators/{id}", id)).andExpect(status().isOk());
        mockMvc.perform(get("/api/curators/{id}", UUID.randomUUID())).andExpect(status().isNotFound());

        mockMvc.perform(put("/api/curators/update/{id}", id)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"Updated\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/curators/delete/{id}", id).with(csrf()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/curators/by-art-style").param("name", "Sculpture"))
                .andExpect(status().isOk());
    }

    @Test
    void addArtStyleAndChangeHallHandleStatusCodes() throws Exception {
        UUID curatorId = UUID.randomUUID();
        UUID styleId = UUID.randomUUID();

        when(curatorServ.addArtStyleToCurator(curatorId, styleId))
                .thenReturn("Art style added to the curator")
                .thenReturn("The curator already has that art style");

        mockMvc.perform(put("/api/curators/{curatorId}/art-styles/{artStyleId}", curatorId, styleId)
                .with(csrf()))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/curators/{curatorId}/art-styles/{artStyleId}", curatorId, styleId)
                .with(csrf()))
                .andExpect(status().isConflict());

        when(curatorServ.updateCuratorExhibitionHall(curatorId, 1))
                .thenReturn("Exhibition hall changed successfully")
                .thenReturn("That exhibition hall is taken by another curator");

        mockMvc.perform(patch("/api/curators/{curatorId}/exhibition-hall", curatorId)
                .with(csrf())
                .param("hallNumber", "1"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/curators/{curatorId}/exhibition-hall", curatorId)
                .with(csrf())
                .param("hallNumber", "1"))
                .andExpect(status().isConflict());
    }
}