package com.t24.ticketing.controller;

import com.t24.ticketing.dto.*;
import com.t24.ticketing.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN_DSI')")
public class AdminController {

    private final AdminService adminService;

    /* USERS */
    @PostMapping("/utilisateurs")
    public ResponseEntity<UtilisateurDTO> createUtilisateur(@Valid @RequestBody UtilisateurCreateDTO dto) {
        return ResponseEntity.ok(adminService.createUtilisateur(dto));
    }

    @PutMapping("/utilisateurs/{id}")
    public ResponseEntity<UtilisateurDTO> updateUtilisateur(@PathVariable Integer id, @Valid @RequestBody UtilisateurCreateDTO dto) {
        return ResponseEntity.ok(adminService.updateUtilisateur(id, dto));
    }

    @GetMapping("/utilisateurs")
    public ResponseEntity<List<UtilisateurDTO>> getAllUtilisateurs() {
        return ResponseEntity.ok(adminService.getAllUtilisateurs());
    }

    @DeleteMapping("/utilisateurs/{id}")
    public ResponseEntity<Void> deleteUtilisateur(@PathVariable Integer id) {
        adminService.deleteUtilisateur(id);
        return ResponseEntity.noContent().build();
    }

    /* ROLES */
    @PostMapping("/roles")
    public ResponseEntity<RoleDTO> createRole(@Valid @RequestBody RoleCreateDTO dto) {
        return ResponseEntity.ok(adminService.createRole(dto));
    }

    @PutMapping("/roles/{id}")
    public ResponseEntity<RoleDTO> updateRole(@PathVariable Integer id, @Valid @RequestBody RoleCreateDTO dto) {
        return ResponseEntity.ok(adminService.updateRole(id, dto));
    }

    @GetMapping("/roles")
    public ResponseEntity<List<RoleDTO>> getAllRoles() {
        return ResponseEntity.ok(adminService.getAllRoles());
    }

    @DeleteMapping("/roles/{id}")
    public ResponseEntity<Void> deleteRole(@PathVariable Integer id) {
        adminService.deleteRole(id);
        return ResponseEntity.noContent().build();
    }

    /* PRIVILEGES */
    @GetMapping("/privileges")
    public ResponseEntity<List<PrivilegeDTO>> getAllPrivileges() {
        return ResponseEntity.ok(adminService.getAllPrivileges());
    }

    /* AGENCES */
    @PostMapping("/agences")
    public ResponseEntity<AgenceDTO> createAgence(@Valid @RequestBody AgenceCreateDTO dto) {
        return ResponseEntity.ok(adminService.createAgence(dto));
    }

    @GetMapping("/agences")
    public ResponseEntity<List<AgenceDTO>> getAllAgences() {
        return ResponseEntity.ok(adminService.getAllAgences());
    }

    @PutMapping("/agences/{id}")
    public ResponseEntity<AgenceDTO> updateAgence(@PathVariable Integer id, @Valid @RequestBody AgenceCreateDTO dto) {
        return ResponseEntity.ok(adminService.updateAgence(id, dto));
    }

    @DeleteMapping("/agences/{id}")
    public ResponseEntity<Void> deleteAgence(@PathVariable Integer id) {
        adminService.deleteAgenceSafe(id);
        return ResponseEntity.noContent().build();
    }

    /* DOMAINES */
    @PostMapping("/domaines")
    public ResponseEntity<DomaineDTO> createDomaine(@Valid @RequestBody DomaineDTO dto) {
        return ResponseEntity.ok(adminService.createDomaine(dto));
    }

    @GetMapping("/domaines")
    public ResponseEntity<List<DomaineDTO>> getAllDomaines() {
        return ResponseEntity.ok(adminService.getAllDomaines());
    }

    @DeleteMapping("/domaines/{id}")
    public ResponseEntity<Void> deleteDomaine(@PathVariable Integer id) {
        adminService.deleteDomaineSafe(id);
        return ResponseEntity.noContent().build();
    }

    /* INCIDENT ASSIGNMENT */
    @PutMapping("/incidents/{incidentId}/assign/{userId}")
    @PreAuthorize("hasRole('ADMIN_DSI')")
    public ResponseEntity<IncidentResponseDTO> assignIncident(@PathVariable Integer incidentId, @PathVariable Integer userId) {
        return ResponseEntity.ok(adminService.assignIncident(incidentId, userId));
    }

    @PatchMapping("/incidents/{incidentId}/unassign")
    @PreAuthorize("hasRole('ADMIN_DSI')")
    public ResponseEntity<IncidentResponseDTO> unassignIncident(@PathVariable Integer incidentId) {
        return ResponseEntity.ok(adminService.unassignIncident(incidentId));
    }

}
