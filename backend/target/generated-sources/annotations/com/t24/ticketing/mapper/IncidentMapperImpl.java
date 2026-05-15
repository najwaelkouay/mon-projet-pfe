package com.t24.ticketing.mapper;

import com.t24.ticketing.dto.IncidentCreateDTO;
import com.t24.ticketing.dto.IncidentResponseDTO;
import com.t24.ticketing.dto.KnowledgeBaseRexDTO;
import com.t24.ticketing.entity.Domaine;
import com.t24.ticketing.entity.Incident;
import com.t24.ticketing.entity.IncidentType;
import com.t24.ticketing.entity.KnowledgeBaseRex;
import com.t24.ticketing.entity.Utilisateur;
import java.util.ArrayList;
import java.util.List;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-05-15T09:42:30+0100",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 21.0.10 (Oracle Corporation)"
)
@Component
public class IncidentMapperImpl implements IncidentMapper {

    @Override
    public Incident toEntity(IncidentCreateDTO dto) {
        if ( dto == null ) {
            return null;
        }

        Incident.IncidentBuilder incident = Incident.builder();

        incident.attachment( dto.getAttachment() );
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
        incidentResponseDTO.setType( entityTypeName( entity ) );
        incidentResponseDTO.setDomaine( entityDomaineName( entity ) );
        incidentResponseDTO.setId( entity.getId() );
        incidentResponseDTO.setReference( entity.getReference() );
        incidentResponseDTO.setDescription( entity.getDescription() );
        incidentResponseDTO.setStatus( entity.getStatus() );
        incidentResponseDTO.setPriorite( entity.getPriorite() );
        incidentResponseDTO.setCreatedAt( entity.getCreatedAt() );
        incidentResponseDTO.setResolvedAt( entity.getResolvedAt() );
        incidentResponseDTO.setAttachment( entity.getAttachment() );

        return incidentResponseDTO;
    }

    @Override
    public List<IncidentResponseDTO> toDtoList(List<Incident> entities) {
        if ( entities == null ) {
            return null;
        }

        List<IncidentResponseDTO> list = new ArrayList<IncidentResponseDTO>( entities.size() );
        for ( Incident incident : entities ) {
            list.add( toDto( incident ) );
        }

        return list;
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
        knowledgeBaseRexDTO.setAttachment( rex.getAttachment() );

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

    private String entityTypeName(Incident incident) {
        if ( incident == null ) {
            return null;
        }
        IncidentType type = incident.getType();
        if ( type == null ) {
            return null;
        }
        String name = type.getName();
        if ( name == null ) {
            return null;
        }
        return name;
    }

    private String entityDomaineName(Incident incident) {
        if ( incident == null ) {
            return null;
        }
        Domaine domaine = incident.getDomaine();
        if ( domaine == null ) {
            return null;
        }
        String name = domaine.getName();
        if ( name == null ) {
            return null;
        }
        return name;
    }
}
