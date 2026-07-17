package com.t24.ticketing.service;

import com.t24.ticketing.dto.*;
import com.t24.ticketing.entity.*;
import com.t24.ticketing.mapper.IncidentMapper;
import com.t24.ticketing.repository.*;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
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
    private final IncidentRepository incidentRepository;
    private final RoleRepository roleRepository;
    private final AgenceRepository agenceRepository;
    private final DomaineRepository domaineRepository;
    private final PrivilegeRepository privilegeRepository;
    private final PasswordEncoder passwordEncoder;
    private final IncidentMapper incidentMapper;
    private final EntityManager entityManager;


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

    @Transactional
    public AgenceDTO updateAgence(Integer id, AgenceCreateDTO dto) {
        Agence agence = agenceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Agence introuvable"));
        agence.setCode(dto.getCode().trim());
        agence.setNom(dto.getNom().trim());
        agence.setVille(dto.getVille().trim());
        Agence saved = agenceRepository.save(agence);
        AgenceDTO res = new AgenceDTO();
        res.setId(saved.getId());
        res.setCode(saved.getCode());
        res.setNom(saved.getNom());
        res.setVille(saved.getVille());
        return res;
    }

    @Transactional
    public void deleteAgenceSafe(Integer id) {
        if (!agenceRepository.existsById(id)) {
            throw new IllegalArgumentException("Agence introuvable");
        }
        if (utilisateurRepository.existsByAgence_Id(id)) {
            long count = utilisateurRepository.countByAgence_Id(id);
            throw new IllegalArgumentException(
                    "Impossible de supprimer cette agence : " + count + " utilisateur(s) y sont rattachés.");
        }
        agenceRepository.deleteById(id);
    }

    /* DOMAINE MANAGEMENT */
    @Transactional
    public DomaineDTO createDomaine(DomaineDTO dto) {
        if (dto.getName() == null || dto.getName().isBlank()) {
            throw new IllegalArgumentException("Le nom du domaine est obligatoire");
        }
        String normalized = dto.getName().trim().toUpperCase();
        if (domaineRepository.existsByNameIgnoreCase(normalized)) {
            throw new IllegalArgumentException("Ce domaine existe déjà");
        }
        Domaine domaine = Domaine.builder().name(normalized).build();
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
    public void deleteDomaineSafe(Integer id) {
        Domaine domaine = domaineRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Domaine introuvable"));

        if ("AUTRE".equalsIgnoreCase(domaine.getName())) {
            throw new IllegalArgumentException("Le domaine AUTRE est réservé et ne peut pas être supprimé");
        }

        if (incidentRepository.countByDomaine_Id(id) > 0) {
            Domaine autre = domaineRepository.findByName("AUTRE")
                    .orElseGet(() -> domaineRepository.save(Domaine.builder().name("AUTRE").build()));
            incidentRepository.reassignDomaine(id, autre);
            entityManager.flush();
        }

        List<Utilisateur> linkedUsers = utilisateurRepository.findAllByDomaine_Id(id);
        if (!linkedUsers.isEmpty()) {
            linkedUsers.forEach(u -> u.setDomaine(null));
            utilisateurRepository.saveAll(linkedUsers);
            entityManager.flush();
        }

        domaineRepository.deleteById(id);
        entityManager.flush();
    }

    @Transactional
    public IncidentResponseDTO assignIncident(Integer incidentId, Integer userId) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));
        Utilisateur assignee = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String role = assignee.getRole() != null ? assignee.getRole().getLabel() : "";
        if (!"SUPPORT_PROD".equals(role) && !"ADMIN_DSI".equals(role)) {
            throw new IllegalArgumentException("L'incident ne peut être affecté qu'à un utilisateur support ou admin");
        }

        if ("SUPPORT_PROD".equals(role)) {
            if (assignee.getDomaine() == null) {
                throw new IllegalArgumentException("L'utilisateur support doit avoir un domaine défini");
            }
            if (incident.getDomaine() == null
                    || !incident.getDomaine().getId().equals(assignee.getDomaine().getId())) {
                throw new IllegalArgumentException(
                        "Le domaine du ticket ne correspond pas au domaine du collaborateur support");
            }
        }

        if (incident.getStatus() == IncidentStatus.CLOTURE) {
            throw new IllegalArgumentException("Les incidents clôturés ne peuvent pas être réaffectés");
        }

        incident.setHandledBy(assignee);
        if (incident.getStatus() == IncidentStatus.OUVERT) {
            incident.setStatus(IncidentStatus.EN_COURS);
        }
        return incidentMapper.toDto(incidentRepository.save(incident));
    }

    @Transactional
    public IncidentResponseDTO unassignIncident(Integer incidentId) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));

        if (incident.getStatus() == IncidentStatus.CLOTURE) {
            throw new IllegalArgumentException("Les incidents clôturés ne peuvent pas être désaffectés");
        }

        incident.setHandledBy(null);
        if (incident.getStatus() == IncidentStatus.EN_COURS) {
            incident.setStatus(IncidentStatus.OUVERT);
        }
        return incidentMapper.toDto(incidentRepository.save(incident));
    }

    @Transactional
    public UtilisateurDTO assignRoleToUser(Integer userId, Integer roleId) {
        Utilisateur user = utilisateurRepository.findById(userId).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Role role = roleRepository.findById(roleId).orElseThrow(() -> new IllegalArgumentException("Role not found"));
        user.setRole(role);
        Utilisateur saved = utilisateurRepository.save(user);
        return mapToDto(saved);
    }
}
