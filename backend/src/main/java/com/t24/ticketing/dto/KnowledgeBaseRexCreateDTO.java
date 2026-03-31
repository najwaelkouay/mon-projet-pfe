package com.t24.ticketing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class KnowledgeBaseRexCreateDTO {
    @NotBlank(message = "Error code is required")
    private String errorCodeT24;

    @NotBlank(message = "Solution text is required")
    private String solutionText;

    private String scriptContent;
    private String attachment;

    @NotNull(message = "Incident ID is required")
    private Integer incidentId;
}
