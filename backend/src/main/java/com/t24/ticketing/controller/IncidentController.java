package com.t24.ticketing.controller;

import com.t24.ticketing.dto.IncidentAssignmentDTO;
import com.t24.ticketing.dto.IncidentCreateDTO;
import com.t24.ticketing.dto.IncidentDashboardDTO;
import com.t24.ticketing.dto.IncidentResponseDTO;
import com.t24.ticketing.dto.DomaineDTO;
import com.t24.ticketing.service.IncidentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/incidents")
@RequiredArgsConstructor
public class IncidentController {

    private final IncidentService incidentService;

    @PostMapping
    @PreAuthorize("hasRole('AGENCE_SIEGE')")
    public ResponseEntity<IncidentResponseDTO> createIncident(@Valid @RequestBody IncidentCreateDTO dto) {
        return ResponseEntity.ok(incidentService.createIncident(dto));
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('AGENCE_SIEGE', 'SUPPORT_PROD', 'ADMIN_DSI')")
    public ResponseEntity<List<IncidentDashboardDTO>> getDashboardIncidents() {
        return ResponseEntity.ok(incidentService.getDashboardIncidents());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('AGENCE_SIEGE')")
    public ResponseEntity<List<IncidentResponseDTO>> getMyIncidents() {
        return ResponseEntity.ok(incidentService.getMyIncidents());
    }

    @GetMapping("/assigned")
    @PreAuthorize("hasRole('SUPPORT_PROD')")
    public ResponseEntity<List<IncidentResponseDTO>> getAssignedIncidents() {
        return ResponseEntity.ok(incidentService.getAssignedIncidents());
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN_DSI')")
    public ResponseEntity<List<IncidentResponseDTO>> getAllIncidents() {
        return ResponseEntity.ok(incidentService.getAllIncidents());
    }

    @GetMapping("/assignments")
    @PreAuthorize("hasAnyRole('ADMIN_DSI', 'SUPPORT_PROD')")
    public ResponseEntity<List<IncidentAssignmentDTO>> getAssignments() {
        return ResponseEntity.ok(incidentService.getAssignments());
    }

    @PutMapping("/{id}/process")
    @PreAuthorize("hasAnyRole('SUPPORT_PROD', 'ADMIN_DSI')")
    public ResponseEntity<IncidentResponseDTO> processIncident(@PathVariable Integer id) {
        return ResponseEntity.ok(incidentService.processIncident(id));
    }

    @PutMapping("/{id}/resolve")
    @PreAuthorize("hasAnyRole('SUPPORT_PROD', 'ADMIN_DSI')")
    public ResponseEntity<IncidentResponseDTO> resolveIncident(@PathVariable Integer id) {
        return ResponseEntity.ok(incidentService.resolveIncident(id));
    }

    @PatchMapping("/{id}/close")
    @PreAuthorize("hasRole('ADMIN_DSI')")
    public ResponseEntity<IncidentResponseDTO> closeIncident(@PathVariable Integer id) {
        return ResponseEntity.ok(incidentService.closeIncident(id));
    }

    @GetMapping("/mttr")
    @PreAuthorize("hasAnyRole('SUPPORT_PROD', 'ADMIN_DSI')")
    public ResponseEntity<Map<String, Double>> getMTTR() {
        return ResponseEntity.ok(Map.of("averageMTTR_Hours", incidentService.calculateAverageMTTR()));
    }

    @GetMapping("/domaines")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DomaineDTO>> getDomaines() {
        return ResponseEntity.ok(incidentService.getDomaines());
    }
}
