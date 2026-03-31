package com.t24.ticketing.dto;

import com.t24.ticketing.entity.IncidentPriority;
import com.t24.ticketing.entity.IncidentStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class IncidentResponseDTO {
    private Integer id;
    private String reference;
    private String type;
    private String domaine;
    private String description;
    private IncidentStatus status;
    private IncidentPriority priorite;
    private LocalDateTime createdAt;
    private LocalDateTime resolvedAt;
    private String createdByUsername;
    private String handledByUsername;
    private String attachment;
    private KnowledgeBaseRexDTO rex;
}
