package com.kigali.gallery.security;

import java.util.UUID;

public class UserRequest {

    private String username;
    private String password;
    private Role role;
    private boolean enabled = true;
    private UUID artistId;
    private UUID curatorId;

    public UserRequest() {
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public UUID getArtistId() {
        return artistId;
    }

    public void setArtistId(UUID artistId) {
        this.artistId = artistId;
    }

    public UUID getCuratorId() {
        return curatorId;
    }

    public void setCuratorId(UUID curatorId) {
        this.curatorId = curatorId;
    }
}