package com.t24.ticketing.controller;

import com.t24.ticketing.dto.AgenceCreateDTO;
import com.t24.ticketing.dto.AgenceDTO;
import com.t24.ticketing.dto.RoleCreateDTO;
import com.t24.ticketing.dto.RoleDTO;
import com.t24.ticketing.dto.UtilisateurCreateDTO;
import com.t24.ticketing.dto.UtilisateurDTO;
import com.t24.ticketing.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ADMIN_DSI', 'SUPPORT_PROD')")
    public ResponseEntity<String> getAdminDashboard() {
        return ResponseEntity.ok("Admin Dashboard: Welcome DSI / Support.");
    }

    @PostMapping("/utilisateurs")
    @PreAuthorize("hasAnyRole('ADMIN_DSI', 'SUPPORT_PROD')")
    public ResponseEntity<UtilisateurDTO> createUtilisateur(@Valid @RequestBody UtilisateurCreateDTO dto) {
        return ResponseEntity.ok(adminService.createUtilisateur(dto));
    }

    @PostMapping("/roles")
    @PreAuthorize("hasRole('ADMIN_DSI')")
    public ResponseEntity<RoleDTO> createRole(@Valid @RequestBody RoleCreateDTO dto) {
        return ResponseEntity.ok(adminService.createRole(dto));
    }

    @PostMapping("/agences")
    @PreAuthorize("hasAnyRole('ADMIN_DSI', 'SUPPORT_PROD')")
    public ResponseEntity<AgenceDTO> createAgence(@Valid @RequestBody AgenceCreateDTO dto) {
        return ResponseEntity.ok(adminService.createAgence(dto));
    }

    @GetMapping("/utilisateurs")
    @PreAuthorize("hasAnyRole('ADMIN_DSI', 'SUPPORT_PROD')")
    public ResponseEntity<java.util.List<UtilisateurDTO>> getAllUtilisateurs() {
        return ResponseEntity.ok(adminService.getAllUtilisateurs());
    }

    @PutMapping("/utilisateurs/{id}")
    @PreAuthorize("hasAnyRole('ADMIN_DSI', 'SUPPORT_PROD')")
    public ResponseEntity<UtilisateurDTO> updateUtilisateur(@PathVariable Integer id,
            @Valid @RequestBody UtilisateurCreateDTO dto) {
        return ResponseEntity.ok(adminService.updateUtilisateur(id, dto));
    }

    @DeleteMapping("/utilisateurs/{id}")
    @PreAuthorize("hasRole('ADMIN_DSI')")
    public ResponseEntity<Void> deleteUtilisateur(@PathVariable Integer id) {
        adminService.deleteUtilisateur(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/roles")
    @PreAuthorize("hasRole('ADMIN_DSI')")
    public ResponseEntity<java.util.List<RoleDTO>> getAllRoles() {
        return ResponseEntity.ok(adminService.getAllRoles());
    }

    @PutMapping("/roles/{id}")
    @PreAuthorize("hasRole('ADMIN_DSI')")
    public ResponseEntity<RoleDTO> updateRole(@PathVariable Integer id, @Valid @RequestBody RoleCreateDTO dto) {
        return ResponseEntity.ok(adminService.updateRole(id, dto));
    }

    @DeleteMapping("/roles/{id}")
    @PreAuthorize("hasRole('ADMIN_DSI')")
    public ResponseEntity<Void> deleteRole(@PathVariable Integer id) {
        adminService.deleteRole(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/agences")
    @PreAuthorize("hasAnyRole('ADMIN_DSI', 'SUPPORT_PROD')")
    public ResponseEntity<java.util.List<AgenceDTO>> getAllAgences() {
        return ResponseEntity.ok(adminService.getAllAgences());
    }

    @PutMapping("/agences/{id}")
    @PreAuthorize("hasAnyRole('ADMIN_DSI', 'SUPPORT_PROD')")
    public ResponseEntity<AgenceDTO> updateAgence(@PathVariable Integer id, @Valid @RequestBody AgenceCreateDTO dto) {
        return ResponseEntity.ok(adminService.updateAgence(id, dto));
    }

    @DeleteMapping("/agences/{id}")
    @PreAuthorize("hasAnyRole('ADMIN_DSI', 'SUPPORT_PROD')")
    public ResponseEntity<Void> deleteAgence(@PathVariable Integer id) {
        adminService.deleteAgence(id);
        return ResponseEntity.ok().build();
    }
}
