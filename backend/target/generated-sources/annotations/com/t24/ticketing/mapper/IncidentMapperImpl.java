package com.t24.ticketing.mapper;

import com.t24.ticketing.dto.IncidentCreateDTO;
import com.t24.ticketing.dto.IncidentResponseDTO;
import com.t24.ticketing.dto.KnowledgeBaseRexDTO;
import com.t24.ticketing.entity.Incident;
import com.t24.ticketing.entity.KnowledgeBaseRex;
import com.t24.ticketing.entity.Utilisateur;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-03-10T09:58:12+0000",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 21.0.10 (Microsoft)"
)
@Component
public class IncidentMapperImpl implements IncidentMapper {

    @Override
    public Incident toEntity(IncidentCreateDTO dto) {
        if ( dto == null ) {
            return null;
        }

        Incident.IncidentBuilder incident = Incident.builder();

        incident.type( dto.getType() );
        incident.description( dto.getDescription() );
        incident.priorite( dto.getPriorite() );

        return incident.build();
    }

    @Override
    public IncidentResponseDTO toDto(Incident entity) {
        if ( entity == null ) {
            return null;
        }

        IncidentResponseDTO incidentResponseDTO = new IncidentResponseDTO();

        incidentResponseDTO.setCreatedByUsername( entityCreatedByUsername( entity ) );
        incidentResponseDTO.setHandledByUsername( entityHandledByUsername( entity ) );
        incidentResponseDTO.setId( entity.getId() );
        incidentResponseDTO.setReference( entity.getReference() );
        incidentResponseDTO.setType( entity.getType() );
        incidentResponseDTO.setDescription( entity.getDescription() );
        incidentResponseDTO.setStatus( entity.getStatus() );
        incidentResponseDTO.setPriorite( entity.getPriorite() );
        incidentResponseDTO.setCreatedAt( entity.getCreatedAt() );
        incidentResponseDTO.setResolvedAt( entity.getResolvedAt() );

        return incidentResponseDTO;
    }

    @Override
    public KnowledgeBaseRexDTO rexToDto(KnowledgeBaseRex rex) {
        if ( rex == null ) {
            return null;
        }

        KnowledgeBaseRexDTO knowledgeBaseRexDTO = new KnowledgeBaseRexDTO();

        knowledgeBaseRexDTO.setId( rex.getId() );
        knowledgeBaseRexDTO.setErrorCodeT24( rex.getErrorCodeT24() );
        knowledgeBaseRexDTO.setSolutionText( rex.getSolutionText() );
        knowledgeBaseRexDTO.setScriptContent( rex.getScriptContent() );

        return knowledgeBaseRexDTO;
    }

    private String entityCreatedByUsername(Incident incident) {
        if ( incident == null ) {
            return null;
        }
        Utilisateur createdBy = incident.getCreatedBy();
        if ( createdBy == null ) {
            return null;
        }
        String username = createdBy.getUsername();
        if ( username == null ) {
            return null;
        }
        return username;
    }

    private String entityHandledByUsername(Incident incident) {
        if ( incident == null ) {
            return null;
        }
        Utilisateur handledBy = incident.getHandledBy();
        if ( handledBy == null ) {
            return null;
        }
        String username = handledBy.getUsername();
        if ( username == null ) {
            return null;
        }
        return username;
    }
}
