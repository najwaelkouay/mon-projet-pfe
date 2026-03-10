package com.t24.ticketing.service;

import com.t24.ticketing.dto.IncidentCreateDTO;
import com.t24.ticketing.dto.IncidentResponseDTO;
import com.t24.ticketing.entity.Incident;
import com.t24.ticketing.entity.IncidentStatus;
import com.t24.ticketing.entity.Utilisateur;
import com.t24.ticketing.mapper.IncidentMapper;
import com.t24.ticketing.repository.IncidentRepository;
import com.t24.ticketing.repository.KnowledgeBaseRexRepository;
import com.t24.ticketing.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class IncidentService {
    private final IncidentRepository incidentRepository;
    private final KnowledgeBaseRexRepository kbRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final IncidentMapper incidentMapper;

    public Utilisateur getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return utilisateurRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private IncidentResponseDTO toDtoWithRex(Incident incident) {
        IncidentResponseDTO dto = incidentMapper.toDto(incident);
        kbRepository.findByIncidentId(incident.getId()).ifPresent(rex -> {
            dto.setRex(incidentMapper.rexToDto(rex));
        });
        return dto;
    }

    @Transactional
    public IncidentResponseDTO createIncident(IncidentCreateDTO dto) {
        Incident incident = incidentMapper.toEntity(dto);
        incident.setReference("INC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        incident.setCreatedBy(getCurrentUser());
        incident.setStatus(IncidentStatus.OUVERT);

        Incident saved = incidentRepository.save(incident);
        return toDtoWithRex(saved);
    }

    public List<IncidentResponseDTO> getMyIncidents() {
        Utilisateur current = getCurrentUser();
        List<Incident> incidents = incidentRepository.findByCreatedById(current.getId());
        return incidents.stream().map(this::toDtoWithRex).collect(Collectors.toList());
    }

    public List<IncidentResponseDTO> getAllIncidents() {
        return incidentRepository.findAll().stream().map(this::toDtoWithRex).collect(Collectors.toList());
    }

    @Transactional
    public IncidentResponseDTO processIncident(Integer incidentId) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));

        if (incident.getStatus() != IncidentStatus.OUVERT) {
            throw new IllegalArgumentException("Incident must be OUVERT to process");
        }

        incident.setStatus(IncidentStatus.EN_COURS);
        incident.setHandledBy(getCurrentUser());

        return toDtoWithRex(incidentRepository.save(incident));
    }

    @Transactional
    public IncidentResponseDTO resolveIncident(Integer incidentId) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));

        if (incident.getStatus() != IncidentStatus.EN_COURS) {
            throw new IllegalArgumentException("Incident must be EN_COURS to resolve");
        }

        incident.setStatus(IncidentStatus.RESOLU);
        incident.setResolvedAt(LocalDateTime.now());

        return toDtoWithRex(incidentRepository.save(incident));
    }

    @Transactional
    public IncidentResponseDTO closeIncident(Integer incidentId) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));

        // Critical Requirement: MUST fail if KnowledgeBase_REX entry not created
        boolean hasRex = kbRepository.findByIncidentId(incidentId).isPresent();
        if (!hasRex) {
            throw new IllegalArgumentException("Cannot close complex incident without a KnowledgeBase REX entry.");
        }

        incident.setStatus(IncidentStatus.CLOTURE);
        return toDtoWithRex(incidentRepository.save(incident));
    }

    public double calculateAverageMTTR() {
        List<Incident> resolvedIncidents = incidentRepository.findAll()
                .stream()
                .filter(i -> i.getResolvedAt() != null && i.getCreatedAt() != null)
                .collect(Collectors.toList());

        if (resolvedIncidents.isEmpty())
            return 0.0;

        long totalSeconds = 0;
        for (Incident i : resolvedIncidents) {
            totalSeconds += Duration.between(i.getCreatedAt(), i.getResolvedAt()).getSeconds();
        }

        return (double) totalSeconds / 3600.0 / resolvedIncidents.size(); // MTTR in Hours
    }
}
