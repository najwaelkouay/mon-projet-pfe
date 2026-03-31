package com.t24.ticketing.service;

import com.t24.ticketing.dto.IncidentCreateDTO;
import com.t24.ticketing.dto.IncidentResponseDTO;
import com.t24.ticketing.dto.IncidentTypeDTO;
import com.t24.ticketing.dto.DomaineDTO;
import com.t24.ticketing.entity.Incident;
import com.t24.ticketing.entity.IncidentStatus;
import com.t24.ticketing.entity.Utilisateur;
import com.t24.ticketing.mapper.IncidentMapper;
import com.t24.ticketing.repository.IncidentRepository;
import com.t24.ticketing.repository.IncidentTypeRepository;
import com.t24.ticketing.repository.DomaineRepository;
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
    private final IncidentTypeRepository typeRepository;
    private final DomaineRepository domaineRepository;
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
        
        incident.setType(typeRepository.findById(dto.getTypeId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid Type ID")));
        incident.setDomaine(domaineRepository.findById(dto.getDomaineId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid Domaine ID")));

        Incident saved = incidentRepository.save(incident);
        return toDtoWithRex(saved);
    }

    public List<IncidentResponseDTO> getMyIncidents() {
        Utilisateur current = getCurrentUser();
        List<Incident> incidents = incidentRepository.findByCreatedById(current.getId());
        return incidents.stream().map(this::toDtoWithRex).collect(Collectors.toList());
    }

    public List<IncidentResponseDTO> getAllIncidents() {
        Utilisateur current = getCurrentUser();
        String role = current.getRole().getLabel();
        
        List<Incident> all = incidentRepository.findAll();
        
        // If Support Prod, filter by domain
        if (role.equals("SUPPORT_PROD")) {
            if (current.getDomaine() != null) {
                return all.stream()
                        .filter(i -> i.getDomaine() != null && i.getDomaine().getId().equals(current.getDomaine().getId()))
                        .map(this::toDtoWithRex)
                        .collect(Collectors.toList());
            } else {
                // If support has no domain, he sees nothing (as requested "only get tickets in his domaine")
                return List.of();
            }
        }
        
        // Admin DSI sees everything
        return all.stream().map(this::toDtoWithRex).collect(Collectors.toList());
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

        boolean hasRex = kbRepository.findByIncidentId(incidentId).isPresent();
        if (!hasRex) {
            throw new IllegalArgumentException("Cannot close complex incident without a KnowledgeBase REX entry.");
        }

        incident.setStatus(IncidentStatus.CLOTURE);
        return toDtoWithRex(incidentRepository.save(incident));
    }

    public List<IncidentTypeDTO> getTypes() {
        return typeRepository.findAll().stream().map(t -> {
            IncidentTypeDTO d = new IncidentTypeDTO(); d.setId(t.getId()); d.setName(t.getName()); return d;
        }).collect(Collectors.toList());
    }

    public List<DomaineDTO> getDomaines() {
        return domaineRepository.findAll().stream().map(d -> {
            DomaineDTO dto = new DomaineDTO(); dto.setId(d.getId()); dto.setName(d.getName()); return dto;
        }).collect(Collectors.toList());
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

        return (double) totalSeconds / 3600.0 / resolvedIncidents.size();
    }
}
