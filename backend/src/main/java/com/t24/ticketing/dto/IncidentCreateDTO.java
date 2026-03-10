package com.t24.ticketing.dto;

import com.t24.ticketing.entity.IncidentPriority;
import com.t24.ticketing.entity.IncidentType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class IncidentCreateDTO {
    @NotNull(message = "Type is required")
    private IncidentType type;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Priority is required")
    private IncidentPriority priorite;
}
