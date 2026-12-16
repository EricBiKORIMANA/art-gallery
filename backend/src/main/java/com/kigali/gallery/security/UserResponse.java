package com.kigali.gallery.security;

import java.util.UUID;

public class UserResponse {

    private UUID id;
    private String username;
    private Role role;
    private boolean enabled;
    private UUID artistId;
    private String artistCode;
    private UUID curatorId;

    public UserResponse() {
    }

    public static UserResponse from(User user) {
        UserResponse r = new UserResponse();
        r.id = user.getId();
        r.username = user.getUsername();
        r.role = user.getRole();
        r.enabled = user.isEnabled();
        if (user.getArtist() != null) {
            r.artistId = user.getArtist().getId();
            r.artistCode = user.getArtist().getArtistCode();
        }
        if (user.getCurator() != null) {
            r.curatorId = user.getCurator().getId();
        }
        return r;
    }

    public UUID getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public Role getRole() {
        return role;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public UUID getArtistId() {
        return artistId;
    }

    public String getArtistCode() {
        return artistCode;
    }

    public UUID getCuratorId() {
        return curatorId;
    }
}