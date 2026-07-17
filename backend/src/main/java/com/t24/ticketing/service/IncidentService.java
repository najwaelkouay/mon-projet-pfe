package com.t24.ticketing.service;

import com.t24.ticketing.dto.DomaineDTO;
import com.t24.ticketing.dto.IncidentAssignmentDTO;
import com.t24.ticketing.dto.IncidentCreateDTO;
import com.t24.ticketing.dto.IncidentDashboardDTO;
import com.t24.ticketing.dto.IncidentResponseDTO;
import com.t24.ticketing.entity.Incident;
import com.t24.ticketing.entity.IncidentStatus;
import com.t24.ticketing.entity.IncidentType;
import com.t24.ticketing.entity.Utilisateur;
import com.t24.ticketing.mapper.IncidentMapper;
import com.t24.ticketing.repository.IncidentRepository;
import com.t24.ticketing.repository.DomaineRepository;
import com.t24.ticketing.repository.IncidentTypeRepository;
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
    private final DomaineRepository domaineRepository;
    private final IncidentTypeRepository incidentTypeRepository;
    private final IncidentMapper incidentMapper;

    public Utilisateur getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return utilisateurRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private String currentRole() {
        return getCurrentUser().getRole().getLabel();
    }

    private IncidentResponseDTO toDtoWithRex(Incident incident) {
        IncidentResponseDTO dto = incidentMapper.toDto(incident);
        kbRepository.findByIncidentId(incident.getId()).ifPresent(rex -> {
            dto.setRex(incidentMapper.rexToDto(rex));
        });
        return dto;
    }

    private void assertAssignedToCurrentUser(Incident incident, Utilisateur current) {
        if (incident.getHandledBy() == null
                || !incident.getHandledBy().getId().equals(current.getId())) {
            throw new IllegalArgumentException("Ce ticket ne vous est pas affecté");
        }
    }

    @Transactional
    public IncidentResponseDTO createIncident(IncidentCreateDTO dto) {
        Incident incident = incidentMapper.toEntity(dto);
        incident.setReference("INC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        incident.setCreatedBy(getCurrentUser());
        incident.setStatus(IncidentStatus.OUVERT);
        incident.setDomaine(domaineRepository.findById(dto.getDomaineId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid Domaine ID")));
        incident.setType(resolveIncidentType(dto.getTypeId()));

        Incident saved = incidentRepository.save(incident);
        return toDtoWithRex(saved);
    }

    @Transactional(readOnly = true)
    public List<IncidentDashboardDTO> getDashboardIncidents() {
        Utilisateur current = getCurrentUser();
        String role = currentRole();

        List<Incident> incidents = switch (role) {
            case "AGENCE_SIEGE" -> incidentRepository.findByCreatedById(current.getId());
            case "SUPPORT_PROD" -> incidentRepository.findByHandledByIdOrderByCreatedAtDesc(current.getId());
            case "ADMIN_DSI" -> incidentRepository.findAllByOrderByCreatedAtDesc();
            default -> List.of();
        };

        return incidents.stream()
                .map(incidentMapper::toDashboardDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<IncidentResponseDTO> getMyIncidents() {
        Utilisateur current = getCurrentUser();
        List<Incident> incidents = incidentRepository.findByCreatedById(current.getId());
        return incidents.stream().map(this::toDtoWithRex).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<IncidentResponseDTO> getAssignedIncidents() {
        Utilisateur current = getCurrentUser();
        if (!"SUPPORT_PROD".equals(currentRole())) {
            throw new IllegalArgumentException("Accès réservé aux techniciens");
        }
        return incidentRepository.findByHandledByIdOrderByCreatedAtDesc(current.getId()).stream()
                .map(this::toDtoWithRex)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<IncidentResponseDTO> getAllIncidents() {
        if (!"ADMIN_DSI".equals(currentRole())) {
            throw new IllegalArgumentException("Accès réservé à l'administrateur");
        }
        return incidentRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDtoWithRex)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<IncidentAssignmentDTO> getAssignments() {
        Utilisateur current = getCurrentUser();
        String role = currentRole();

        List<Incident> incidents = switch (role) {
            case "ADMIN_DSI" -> incidentRepository.findByHandledByIsNotNullOrderByCreatedAtDesc();
            case "SUPPORT_PROD" -> incidentRepository.findByHandledByIdOrderByCreatedAtDesc(current.getId());
            default -> List.of();
        };

        return incidents.stream()
                .map(incidentMapper::toAssignmentDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public IncidentResponseDTO processIncident(Integer incidentId) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));

        if (incident.getStatus() != IncidentStatus.OUVERT && incident.getStatus() != IncidentStatus.EN_COURS) {
            throw new IllegalArgumentException("Incident must be OUVERT or EN_COURS to process");
        }

        Utilisateur current = getCurrentUser();
        if ("SUPPORT_PROD".equals(currentRole())) {
            assertAssignedToCurrentUser(incident, current);
        } else if ("ADMIN_DSI".equals(currentRole())) {
            if (incident.getHandledBy() != null
                    && !incident.getHandledBy().getId().equals(current.getId())) {
                throw new IllegalArgumentException("Cet incident est affecté à un autre intervenant");
            }
        } else {
            throw new IllegalArgumentException("Action non autorisée");
        }

        incident.setStatus(IncidentStatus.EN_COURS);
        return toDtoWithRex(incidentRepository.save(incident));
    }

    @Transactional
    public IncidentResponseDTO resolveIncident(Integer incidentId) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));

        if (incident.getStatus() != IncidentStatus.EN_COURS) {
            throw new IllegalArgumentException("Incident must be EN_COURS to resolve");
        }

        Utilisateur current = getCurrentUser();
        if ("SUPPORT_PROD".equals(currentRole())) {
            assertAssignedToCurrentUser(incident, current);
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

    public List<DomaineDTO> getDomaines() {
        return domaineRepository.findAll().stream().map(d -> {
            DomaineDTO dto = new DomaineDTO(); dto.setId(d.getId()); dto.setName(d.getName()); return dto;
        }).collect(Collectors.toList());
    }

    public double calculateAverageMTTR() {
        Utilisateur current = getCurrentUser();
        List<Incident> source = switch (currentRole()) {
            case "ADMIN_DSI" -> incidentRepository.findAll();
            case "SUPPORT_PROD" -> incidentRepository.findByHandledByIdOrderByCreatedAtDesc(current.getId());
            default -> List.of();
        };

        List<Incident> resolvedIncidents = source.stream()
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

    private IncidentType resolveIncidentType(Integer typeId) {
        if (typeId != null) {
            return incidentTypeRepository.findById(typeId)
                    .orElseThrow(() -> new IllegalArgumentException("Invalid Type ID"));
        }
        return incidentTypeRepository.findByName("INCIDENT")
                .or(() -> incidentTypeRepository.findAll().stream().findFirst())
                .orElseThrow(() -> new IllegalArgumentException("Aucun type d'incident configuré"));
    }
}
