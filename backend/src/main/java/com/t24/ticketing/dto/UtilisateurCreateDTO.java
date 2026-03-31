package com.t24.ticketing.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UtilisateurCreateDTO {
    @NotBlank(message = "Username is required")
    private String username;

    private String password;

    @Email(message = "Email should be valid")
    @NotBlank(message = "Email is required")
    private String email;

    @NotNull(message = "Role ID is required")
    private Integer roleId;

    @NotNull(message = "Agence ID is required")
    private Integer agenceId;
    
    private Integer domaineId;
}
