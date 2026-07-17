package com.t24.ticketing.mapper;

import com.t24.ticketing.dto.IncidentAssignmentDTO;
import com.t24.ticketing.dto.IncidentCreateDTO;
import com.t24.ticketing.dto.IncidentDashboardDTO;
import com.t24.ticketing.dto.IncidentResponseDTO;
import com.t24.ticketing.dto.KnowledgeBaseRexDTO;
import com.t24.ticketing.entity.Incident;
import com.t24.ticketing.entity.KnowledgeBaseRex;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface IncidentMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "reference", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "resolvedAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "handledBy", ignore = true)
    @Mapping(target = "type", ignore = true)
    @Mapping(target = "domaine", ignore = true)
    @Mapping(target = "attachment", source = "attachment")
    Incident toEntity(IncidentCreateDTO dto);

    @Mapping(target = "createdByUsername", source = "createdBy.username")
    @Mapping(target = "createdByAgenceCode", source = "createdBy.agence.code")
    @Mapping(target = "createdByAgenceNom", source = "createdBy.agence.nom")
    @Mapping(target = "handledByUsername", source = "handledBy.username")
    @Mapping(target = "domaine", source = "domaine.name")
    @Mapping(target = "rex", ignore = true)
    IncidentResponseDTO toDto(Incident entity);

    @Mapping(target = "createdByUsername", source = "createdBy.username")
    @Mapping(target = "createdByAgenceCode", source = "createdBy.agence.code")
    @Mapping(target = "createdByAgenceNom", source = "createdBy.agence.nom")
    @Mapping(target = "domaine", source = "domaine.name")
    IncidentDashboardDTO toDashboardDto(Incident entity);

    @Mapping(target = "createdByUsername", source = "createdBy.username")
    @Mapping(target = "createdByAgenceNom", source = "createdBy.agence.nom")
    @Mapping(target = "handledById", source = "handledBy.id")
    @Mapping(target = "handledByUsername", source = "handledBy.username")
    @Mapping(target = "domaine", source = "domaine.name")
    IncidentAssignmentDTO toAssignmentDto(Incident entity);

    List<IncidentResponseDTO> toDtoList(List<Incident> entities);

    KnowledgeBaseRexDTO rexToDto(KnowledgeBaseRex rex);
}
