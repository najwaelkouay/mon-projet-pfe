package com.t24.ticketing.service;

import com.t24.ticketing.dto.AgenceCreateDTO;
import com.t24.ticketing.dto.AgenceDTO;
import com.t24.ticketing.dto.RoleCreateDTO;
import com.t24.ticketing.dto.RoleDTO;
import com.t24.ticketing.dto.UtilisateurCreateDTO;
import com.t24.ticketing.dto.UtilisateurDTO;
import com.t24.ticketing.entity.Agence;
import com.t24.ticketing.entity.Role;
import com.t24.ticketing.entity.Utilisateur;
import com.t24.ticketing.repository.AgenceRepository;
import com.t24.ticketing.repository.RoleRepository;
import com.t24.ticketing.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UtilisateurRepository utilisateurRepository;
    private final RoleRepository roleRepository;
    private final AgenceRepository agenceRepository;
    private final PasswordEncoder passwordEncoder;

    private Utilisateur getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return utilisateurRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    @Transactional
    public UtilisateurDTO createUtilisateur(UtilisateurCreateDTO dto) {
        if (utilisateurRepository.findByUsername(dto.getUsername()).isPresent()) {
            throw new IllegalArgumentException("Username already exists");
        }

        Role role = roleRepository.findById(dto.getRoleId())
                .orElseThrow(() -> new IllegalArgumentException("Role not found"));

        Utilisateur currentUser = getCurrentUser();
        if (!currentUser.getRole().getLabel().equals("ROLE_ADMIN_DSI") && role.getLabel().equals("ROLE_ADMIN_DSI")) {
            throw new IllegalArgumentException("Only an Admin DSI can create an Admin DSI user.");
        }

        Agence agence = agenceRepository.findById(dto.getAgenceId())
                .orElseThrow(() -> new IllegalArgumentException("Agence not found"));

        if (dto.getPassword() == null || dto.getPassword().isBlank()) {
            throw new IllegalArgumentException("Password is required when creating a new user.");
        }

        Utilisateur user = Utilisateur.builder()
                .username(dto.getUsername())
                .email(dto.getEmail())
                .passwordHash(passwordEncoder.encode(dto.getPassword()))
                .role(role)
                .agence(agence)
                .build();

        Utilisateur savedUser = utilisateurRepository.save(user);

        UtilisateurDTO responseDTO = new UtilisateurDTO();
        responseDTO.setId(savedUser.getId());
        responseDTO.setUsername(savedUser.getUsername());
        responseDTO.setEmail(savedUser.getEmail());
        responseDTO.setAgenceCode(savedUser.getAgence().getCode());
        responseDTO.setRoleLabel(savedUser.getRole().getLabel());
        return responseDTO;
    }

    @Transactional
    public RoleDTO createRole(RoleCreateDTO dto) {
        if (roleRepository.findByLabel("ROLE_" + dto.getLabel().toUpperCase()).isPresent()) {
            throw new IllegalArgumentException("Role already exists");
        }

        Role role = Role.builder()
                .label("ROLE_" + dto.getLabel().toUpperCase().replace("ROLE_", ""))
                .build();

        Role savedRole = roleRepository.save(role);

        RoleDTO responseDTO = new RoleDTO();
        responseDTO.setId(savedRole.getId());
        responseDTO.setLabel(savedRole.getLabel());
        return responseDTO;
    }

    @Transactional
    public AgenceDTO createAgence(AgenceCreateDTO dto) {
        Agence agence = Agence.builder()
                .code(dto.getCode())
                .nom(dto.getNom())
                .ville(dto.getVille())
                .build();

        Agence savedAgence = agenceRepository.save(agence);

        AgenceDTO responseDTO = new AgenceDTO();
        responseDTO.setId(savedAgence.getId());
        responseDTO.setCode(savedAgence.getCode());
        responseDTO.setNom(savedAgence.getNom());
        responseDTO.setVille(savedAgence.getVille());
        return responseDTO;
    }

    public java.util.List<UtilisateurDTO> getAllUtilisateurs() {
        return utilisateurRepository.findAll().stream().map(u -> {
            UtilisateurDTO dto = new UtilisateurDTO();
            dto.setId(u.getId());
            dto.setUsername(u.getUsername());
            dto.setEmail(u.getEmail());
            dto.setAgenceCode(u.getAgence().getCode());
            dto.setRoleLabel(u.getRole().getLabel());
            return dto;
        }).collect(java.util.stream.Collectors.toList());
    }

    @Transactional
    public UtilisateurDTO updateUtilisateur(Integer id, UtilisateurCreateDTO dto) {
        Utilisateur user = utilisateurRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Role role = roleRepository.findById(dto.getRoleId())
                .orElseThrow(() -> new IllegalArgumentException("Role not found"));
        Agence agence = agenceRepository.findById(dto.getAgenceId())
                .orElseThrow(() -> new IllegalArgumentException("Agence not found"));

        Utilisateur currentUser = getCurrentUser();
        if (!currentUser.getRole().getLabel().equals("ROLE_ADMIN_DSI") && role.getLabel().equals("ROLE_ADMIN_DSI")) {
            throw new IllegalArgumentException("Only an Admin DSI can assign an Admin DSI role.");
        }

        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        }
        user.setRole(role);
        user.setAgence(agence);

        Utilisateur savedUser = utilisateurRepository.save(user);

        UtilisateurDTO responseDTO = new UtilisateurDTO();
        responseDTO.setId(savedUser.getId());
        responseDTO.setUsername(savedUser.getUsername());
        responseDTO.setEmail(savedUser.getEmail());
        responseDTO.setAgenceCode(savedUser.getAgence().getCode());
        responseDTO.setRoleLabel(savedUser.getRole().getLabel());
        return responseDTO;
    }

    @Transactional
    public void deleteUtilisateur(Integer id) {
        utilisateurRepository.deleteById(id);
    }

    public java.util.List<RoleDTO> getAllRoles() {
        return roleRepository.findAll().stream().map(r -> {
            RoleDTO dto = new RoleDTO();
            dto.setId(r.getId());
            dto.setLabel(r.getLabel());
            return dto;
        }).collect(java.util.stream.Collectors.toList());
    }

    @Transactional
    public RoleDTO updateRole(Integer id, RoleCreateDTO dto) {
        Role role = roleRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Role not found"));
        role.setLabel("ROLE_" + dto.getLabel().toUpperCase().replace("ROLE_", ""));
        Role savedRole = roleRepository.save(role);

        RoleDTO responseDTO = new RoleDTO();
        responseDTO.setId(savedRole.getId());
        responseDTO.setLabel(savedRole.getLabel());
        return responseDTO;
    }

    @Transactional
    public void deleteRole(Integer id) {
        roleRepository.deleteById(id);
    }

    public java.util.List<AgenceDTO> getAllAgences() {
        return agenceRepository.findAll().stream().map(a -> {
            AgenceDTO dto = new AgenceDTO();
            dto.setId(a.getId());
            dto.setCode(a.getCode());
            dto.setNom(a.getNom());
            dto.setVille(a.getVille());
            return dto;
        }).collect(java.util.stream.Collectors.toList());
    }

    @Transactional
    public AgenceDTO updateAgence(Integer id, AgenceCreateDTO dto) {
        Agence agence = agenceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Agence not found"));
        agence.setCode(dto.getCode());
        agence.setNom(dto.getNom());
        agence.setVille(dto.getVille());
        Agence savedAgence = agenceRepository.save(agence);

        AgenceDTO responseDTO = new AgenceDTO();
        responseDTO.setId(savedAgence.getId());
        responseDTO.setCode(savedAgence.getCode());
        responseDTO.setNom(savedAgence.getNom());
        responseDTO.setVille(savedAgence.getVille());
        return responseDTO;
    }

    @Transactional
    public void deleteAgence(Integer id) {
        agenceRepository.deleteById(id);
    }
}
