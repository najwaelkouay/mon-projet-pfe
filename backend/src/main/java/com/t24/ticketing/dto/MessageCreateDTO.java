package com.t24.ticketing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class MessageCreateDTO {
    @NotNull(message = "Incident ID is required")
    private Integer incidentId;

    @NotBlank(message = "Message content is required")
    private String content;

    private String attachment;
}
