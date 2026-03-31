package com.t24.ticketing.mapper;

import com.t24.ticketing.dto.IncidentCreateDTO;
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
    @Mapping(target = "handledByUsername", source = "handledBy.username")
    @Mapping(target = "type", source = "type.name")
    @Mapping(target = "domaine", source = "domaine.name")
    @Mapping(target = "rex", ignore = true)
    IncidentResponseDTO toDto(Incident entity);

    List<IncidentResponseDTO> toDtoList(List<Incident> entities);

    KnowledgeBaseRexDTO rexToDto(KnowledgeBaseRex rex);
}
