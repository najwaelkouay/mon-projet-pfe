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

    @PostMapping("/utilisateurs/{id}/roles/{roleId}")
    public ResponseEntity<UtilisateurDTO> assignRoleToUser(@PathVariable("id") Integer id, @PathVariable("roleId") Integer roleId) {
        return ResponseEntity.ok(adminService.assignRoleToUser(id, roleId));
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
        adminService.deleteDomaine(id);
        return ResponseEntity.noContent().build();
    }

    /* INCIDENT TYPES */
    @PostMapping("/types")
    public ResponseEntity<IncidentTypeDTO> createType(@Valid @RequestBody IncidentTypeDTO dto) {
        return ResponseEntity.ok(adminService.createIncidentType(dto));
    }

    @GetMapping("/types")
    public ResponseEntity<List<IncidentTypeDTO>> getAllTypes() {
        return ResponseEntity.ok(adminService.getAllIncidentTypes());
    }

    @DeleteMapping("/types/{id}")
    public ResponseEntity<Void> deleteType(@PathVariable Integer id) {
        adminService.deleteIncidentType(id);
        return ResponseEntity.noContent().build();
    }
}
