package com.t24.ticketing.dto;

import com.t24.ticketing.entity.IncidentPriority;
import com.t24.ticketing.entity.IncidentStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class IncidentAssignmentDTO {
    private Integer id;
    private String reference;
    private String domaine;
    private IncidentStatus status;
    private IncidentPriority priorite;
    private String createdByUsername;
    private String createdByAgenceNom;
    private Integer handledById;
    private String handledByUsername;
    private LocalDateTime createdAt;
}
