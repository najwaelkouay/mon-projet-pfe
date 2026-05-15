package com.t24.ticketing.service;

import com.t24.ticketing.dto.*;
import com.t24.ticketing.entity.*;
import com.t24.ticketing.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UtilisateurRepository utilisateurRepository;
    private final RoleRepository roleRepository;
    private final AgenceRepository agenceRepository;
    private final IncidentTypeRepository typeRepository;
    private final DomaineRepository domaineRepository;
    private final PrivilegeRepository privilegeRepository;
    private final PasswordEncoder passwordEncoder;


    /* USER MANAGEMENT */
    @Transactional
    public UtilisateurDTO createUtilisateur(UtilisateurCreateDTO dto) {
        if (utilisateurRepository.findByUsername(dto.getUsername()).isPresent()) {
            throw new IllegalArgumentException("Username already exists");
        }

        Role role = roleRepository.findById(dto.getRoleId())
                .orElseThrow(() -> new IllegalArgumentException("Role not found"));

        Agence agence = agenceRepository.findById(dto.getAgenceId())
                .orElseThrow(() -> new IllegalArgumentException("Agence not found"));

        Domaine domaine = null;
        if (dto.getDomaineId() != null) {
            domaine = domaineRepository.findById(dto.getDomaineId())
                .orElseThrow(() -> new IllegalArgumentException("Domaine not found"));
        }

        Utilisateur user = Utilisateur.builder()
                .username(dto.getUsername())
                .email(dto.getEmail())
                .passwordHash(passwordEncoder.encode(dto.getPassword()))
                .role(role)
                .agence(agence)
                .domaine(domaine)
                .build();

        Utilisateur savedUser = utilisateurRepository.save(user);
        return mapToDto(savedUser);
    }

    @Transactional
    public UtilisateurDTO updateUtilisateur(Integer id, UtilisateurCreateDTO dto) {
        Utilisateur user = utilisateurRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Role role = roleRepository.findById(dto.getRoleId()).orElseThrow(() -> new IllegalArgumentException("Role not found"));
        Agence agence = agenceRepository.findById(dto.getAgenceId()).orElseThrow(() -> new IllegalArgumentException("Agence not found"));
        
        Domaine domaine = null;
        if (dto.getDomaineId() != null) {
            domaine = domaineRepository.findById(dto.getDomaineId()).orElseThrow(() -> new IllegalArgumentException("Domaine not found"));
        }

        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        }
        user.setRole(role);
        user.setAgence(agence);
        user.setDomaine(domaine);

        return mapToDto(utilisateurRepository.save(user));
    }

    public List<UtilisateurDTO> getAllUtilisateurs() {
        return utilisateurRepository.findAll().stream().map(this::mapToDto).collect(Collectors.toList());
    }

    private UtilisateurDTO mapToDto(Utilisateur u) {
        UtilisateurDTO dto = new UtilisateurDTO();
        dto.setId(u.getId());
        dto.setUsername(u.getUsername());
        dto.setEmail(u.getEmail());
        dto.setAgenceCode(u.getAgence().getCode());
        dto.setRoleLabel(u.getRole().getLabel());
        if (u.getDomaine() != null) {
            dto.setDomaineName(u.getDomaine().getName());
        }
        if (u.getRole().getPrivileges() != null) {
            dto.setPrivileges(u.getRole().getPrivileges().stream().map(Privilege::getName).collect(Collectors.toSet()));
        }
        return dto;
    }

    @Transactional
    public void deleteUtilisateur(Integer id) { utilisateurRepository.deleteById(id); }

    /* ROLE & PRIVILEGE MANAGEMENT */
    @Transactional
    public RoleDTO createRole(RoleCreateDTO dto) {
        Role role = Role.builder()
                .label(dto.getLabel().toUpperCase().replace("ROLE_", ""))
                .build();
        
        if (dto.getPrivilegeIds() != null) {
            List<Privilege> privileges = privilegeRepository.findAllById(dto.getPrivilegeIds());
            role.setPrivileges(new HashSet<>(privileges));
        }

        Role saved = roleRepository.save(role);
        return mapRoleToDto(saved);
    }
    
    @Transactional
    public RoleDTO updateRole(Integer id, RoleCreateDTO dto) {
        Role role = roleRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Role not found"));
        role.setLabel(dto.getLabel().toUpperCase().replace("ROLE_", ""));
        
        if (dto.getPrivilegeIds() != null) {
            List<Privilege> privileges = privilegeRepository.findAllById(dto.getPrivilegeIds());
            role.setPrivileges(new HashSet<>(privileges));
        }
        
        return mapRoleToDto(roleRepository.save(role));
    }

    public List<RoleDTO> getAllRoles() {
        return roleRepository.findAll().stream().map(this::mapRoleToDto).collect(Collectors.toList());
    }
    
    private RoleDTO mapRoleToDto(Role r) {
        RoleDTO dto = new RoleDTO();
        dto.setId(r.getId());
        dto.setLabel(r.getLabel());
        if (r.getPrivileges() != null) {
            dto.setPrivileges(r.getPrivileges().stream().map(Privilege::getName).collect(Collectors.toList()));
        }
        return dto;
    }

    @Transactional
    public void deleteRole(Integer id) { roleRepository.deleteById(id); }
    
    public List<PrivilegeDTO> getAllPrivileges() {
        return privilegeRepository.findAll().stream().map(p -> {
            PrivilegeDTO dto = new PrivilegeDTO();
            dto.setId(p.getId());
            dto.setName(p.getName());
            return dto;
        }).collect(Collectors.toList());
    }

    /* AGENCE MANAGEMENT */
    @Transactional
    public AgenceDTO createAgence(AgenceCreateDTO dto) {
        Agence agence = Agence.builder().code(dto.getCode()).nom(dto.getNom()).ville(dto.getVille()).build();
        Agence saved = agenceRepository.save(agence);
        AgenceDTO res = new AgenceDTO();
        res.setId(saved.getId()); res.setCode(saved.getCode()); res.setNom(saved.getNom()); res.setVille(saved.getVille());
        return res;
    }
    
    public List<AgenceDTO> getAllAgences() {
        return agenceRepository.findAll().stream().map(a -> {
            AgenceDTO dto = new AgenceDTO();
            dto.setId(a.getId()); dto.setCode(a.getCode()); dto.setNom(a.getNom()); dto.setVille(a.getVille());
            return dto;
        }).collect(Collectors.toList());
    }

    /* DOMAINE MANAGEMENT */
    @Transactional
    public DomaineDTO createDomaine(DomaineDTO dto) {
        Domaine domaine = Domaine.builder().name(dto.getName()).build();
        Domaine saved = domaineRepository.save(domaine);
        DomaineDTO res = new DomaineDTO(); res.setId(saved.getId()); res.setName(saved.getName());
        return res;
    }
    
    public List<DomaineDTO> getAllDomaines() {
        return domaineRepository.findAll().stream().map(d -> {
            DomaineDTO dto = new DomaineDTO(); dto.setId(d.getId()); dto.setName(d.getName());
            return dto;
        }).collect(Collectors.toList());
    }
    
    @Transactional
    public void deleteDomaine(Integer id) { domaineRepository.deleteById(id); }

    /* INCIDENT TYPE MANAGEMENT */
    @Transactional
    public IncidentTypeDTO createIncidentType(IncidentTypeDTO dto) {
        IncidentType type = IncidentType.builder().name(dto.getName()).build();
        IncidentType saved = typeRepository.save(type);
        IncidentTypeDTO res = new IncidentTypeDTO(); res.setId(saved.getId()); res.setName(saved.getName());
        return res;
    }
    
    public List<IncidentTypeDTO> getAllIncidentTypes() {
        return typeRepository.findAll().stream().map(t -> {
            IncidentTypeDTO dto = new IncidentTypeDTO(); dto.setId(t.getId()); dto.setName(t.getName());
            return dto;
        }).collect(Collectors.toList());
    }
    
    @Transactional
    public void deleteIncidentType(Integer id) { typeRepository.deleteById(id); }

    @Transactional
    public UtilisateurDTO assignRoleToUser(Integer userId, Integer roleId) {
        Utilisateur user = utilisateurRepository.findById(userId).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Role role = roleRepository.findById(roleId).orElseThrow(() -> new IllegalArgumentException("Role not found"));
        user.setRole(role);
        Utilisateur saved = utilisateurRepository.save(user);
        return mapToDto(saved);
    }
}
