package com.kigali.gallery.security;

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

@WebMvcTest(UserController.class)
@WithMockUser(roles = "ADMIN")
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userServ;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepo;

    @Test
    void saveGetAllGetByIdUpdateAndDeleteWork() throws Exception {
        UUID id = UUID.randomUUID();
        User user = new User();
        user.setId(id);
        user.setUsername("admin");
        user.setRole(Role.ADMIN);
        user.setEnabled(true);

        when(userServ.saveUser(any(UserRequest.class))).thenReturn("User saved successfully");
        when(userServ.findAllUsers()).thenReturn(List.of(user));
        when(userServ.getUserById(id)).thenReturn(Optional.of(user));
        when(userServ.updateUser(eq(id), any(UserRequest.class))).thenReturn("User updated successfully");
        when(userServ.deleteUser(id)).thenReturn("User deleted successfully");

        mockMvc.perform(post("/api/users/save")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"admin\",\"password\":\"123\",\"role\":\"ADMIN\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/users/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].username").value("admin"));

        mockMvc.perform(get("/api/users/{id}", id)).andExpect(status().isOk());
        mockMvc.perform(get("/api/users/{id}", UUID.randomUUID())).andExpect(status().isNotFound());

        mockMvc.perform(put("/api/users/update/{id}", id)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"admin\",\"role\":\"ADMIN\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/users/delete/{id}", id).with(csrf()))
                .andExpect(status().isOk());
    }
}