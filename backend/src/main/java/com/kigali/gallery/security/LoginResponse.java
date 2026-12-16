package com.kigali.gallery.security;

import java.util.UUID;

public class LoginResponse {

    private String token;
    private String username;
    private Role role;
    private String artistCode;
    private UUID curatorId;

    public LoginResponse() {
    }

    public LoginResponse(String token, String username, Role role, String artistCode, UUID curatorId) {
        this.token = token;
        this.username = username;
        this.role = role;
        this.artistCode = artistCode;
        this.curatorId = curatorId;
    }

    public String getToken() {
        return token;
    }

    public String getUsername() {
        return username;
    }

    public Role getRole() {
        return role;
    }

    public String getArtistCode() {
        return artistCode;
    }

    public UUID getCuratorId() {
        return curatorId;
    }
}