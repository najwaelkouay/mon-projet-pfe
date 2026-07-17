package com.t24.ticketing.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class AssistantRequest {
    @NotBlank(message = "Le message est obligatoire")
    private String message;

    /** Optional prior conversation turns, oldest first. */
    private List<AssistantMessageDTO> history;
}
