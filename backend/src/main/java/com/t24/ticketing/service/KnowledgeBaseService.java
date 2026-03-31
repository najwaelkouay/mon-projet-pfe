package com.t24.ticketing.service;

import com.t24.ticketing.dto.KnowledgeBaseRexCreateDTO;
import com.t24.ticketing.dto.KnowledgeBaseRexDTO;
import com.t24.ticketing.entity.Incident;
import com.t24.ticketing.entity.KnowledgeBaseRex;
import com.t24.ticketing.mapper.IncidentMapper;
import com.t24.ticketing.repository.IncidentRepository;
import com.t24.ticketing.repository.KnowledgeBaseRexRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class KnowledgeBaseService {

    private final KnowledgeBaseRexRepository kbRepository;
    private final IncidentRepository incidentRepository;
    private final IncidentMapper incidentMapper;

    @Transactional
    public KnowledgeBaseRexDTO createRex(KnowledgeBaseRexCreateDTO dto) {
        Incident incident = incidentRepository.findById(dto.getIncidentId())
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));

        if (kbRepository.findByIncidentId(dto.getIncidentId()).isPresent()) {
            throw new IllegalArgumentException("REX already exists for this incident");
        }

        KnowledgeBaseRex rex = KnowledgeBaseRex.builder()
                .errorCodeT24(dto.getErrorCodeT24())
                .solutionText(dto.getSolutionText())
                .scriptContent(dto.getScriptContent())
                .attachment(dto.getAttachment())
                .incident(incident)
                .build();

        return incidentMapper.rexToDto(kbRepository.save(rex));
    }

    public KnowledgeBaseRexDTO findByErrorCode(String errorCode) {
        return kbRepository.findByErrorCodeT24(errorCode)
                .map(incidentMapper::rexToDto)
                .orElseThrow(() -> new IllegalArgumentException("REX not found for error code: " + errorCode));
    }
}
