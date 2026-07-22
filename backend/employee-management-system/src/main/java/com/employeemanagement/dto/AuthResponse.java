package com.employeemanagement.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Response returned upon successful authentication")
public class AuthResponse {

    @Schema(description = "Access token generated for the authenticated session")
    private String token;

    @Schema(description = "Type of the generated token", example = "Bearer")
    private String tokenType = "Bearer";

    @Schema(description = "Username of the authenticated user", example = "admin_user")
    private String username;

    @Schema(description = "Email of the authenticated user", example = "admin@example.com")
    private String email;

    @Schema(description = "Role assigned to the user", example = "ROLE_ADMIN")
    private String role;

    public AuthResponse() {
    }

    public AuthResponse(String token, String username, String email, String role) {
        this.token = token;
        this.username = username;
        this.email = email;
        this.role = role;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public void setTokenType(String tokenType) {
        this.tokenType = tokenType;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
