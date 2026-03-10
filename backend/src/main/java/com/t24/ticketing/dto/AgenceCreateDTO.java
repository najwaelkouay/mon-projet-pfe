package com.t24.ticketing.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AgenceCreateDTO {
    @NotBlank(message = "Code is required")
    private String code;

    @NotBlank(message = "Nom is required")
    private String nom;

    @NotBlank(message = "Ville is required")
    private String ville;
}
