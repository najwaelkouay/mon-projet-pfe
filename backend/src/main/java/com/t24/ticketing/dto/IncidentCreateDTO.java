package com.t24.ticketing.dto;

import com.t24.ticketing.entity.IncidentPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class IncidentCreateDTO {
    @NotNull(message = "TypeId is required")
    private Integer typeId;

    @NotNull(message = "DomaineId is required")
    private Integer domaineId;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Priority is required")
    private IncidentPriority priorite;

    private String attachment;
}
