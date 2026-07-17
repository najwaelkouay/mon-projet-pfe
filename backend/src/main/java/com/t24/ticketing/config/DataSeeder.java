package com.t24.ticketing.config;

import com.t24.ticketing.entity.Agence;
import com.t24.ticketing.entity.Domaine;
import com.t24.ticketing.entity.IncidentType;
import com.t24.ticketing.entity.Role;
import com.t24.ticketing.entity.Utilisateur;
import com.t24.ticketing.repository.AgenceRepository;
import com.t24.ticketing.repository.DomaineRepository;
import com.t24.ticketing.repository.IncidentTypeRepository;
import com.t24.ticketing.repository.RoleRepository;
import com.t24.ticketing.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements ApplicationRunner {

    private final UtilisateurRepository utilisateurRepository;
    private final RoleRepository roleRepository;
    private final AgenceRepository agenceRepository;
    private final DomaineRepository domaineRepository;
    private final IncidentTypeRepository incidentTypeRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Agence agence = agenceRepository.findByCode("SIEGE").orElseGet(() -> {
            Agence a = Agence.builder()
                    .code("SIEGE")
                    .nom("Agence Siège Centrale")
                    .ville("Alger")
                    .build();
            return agenceRepository.save(a);
        });

        Domaine domaine = domaineRepository.findAll().stream()
                .filter(d -> "APPLI-T24".equals(d.getName()))
                .findFirst()
                .orElseGet(() -> domaineRepository.save(Domaine.builder().name("APPLI-T24").build()));

        incidentTypeRepository.findByName("INCIDENT").orElseGet(() ->
                incidentTypeRepository.save(IncidentType.builder().name("INCIDENT").build()));

        ensureRole("ADMIN_DSI");
        ensureRole("SUPPORT_PROD");
        ensureRole("AGENCE_SIEGE");
        ensureRole("MANAGE_USERS");

        seedUser("admin_dsi", "admin@t24bank.dz", "Admin@1234", "ADMIN_DSI", agence, null);
        seedUser("support_prod", "support@t24bank.dz", "Support@1234", "SUPPORT_PROD", agence, domaine);
        seedUser("agence_user", "agence@t24bank.dz", "Agence@1234", "AGENCE_SIEGE", agence, null);
        seedUser("rh_user", "rh@t24bank.dz", "Rh@1234", "MANAGE_USERS", agence, null);

        log.info("=================================================");
        log.info("DEFAULT ACCOUNTS (if they were just created):");
        log.info("  Admin DSI   -> username: admin_dsi    / password: Admin@1234");
        log.info("  Support     -> username: support_prod / password: Support@1234");
        log.info("  Agence User -> username: agence_user  / password: Agence@1234");
        log.info("=================================================");
    }

    private void ensureRole(String label) {
        roleRepository.findByLabel(label).orElseGet(() -> {
            Role r = Role.builder().label(label).build();
            return roleRepository.save(r);
        });
    }

    private void seedUser(String username, String email, String password, String roleLabel, Agence agence, Domaine domaine) {
        if (!utilisateurRepository.existsByUsername(username)) {
            Role role = roleRepository.findByLabel(roleLabel)
                    .orElseThrow(() -> new RuntimeException("Role not found: " + roleLabel));

            Utilisateur user = Utilisateur.builder()
                    .username(username)
                    .email(email)
                    .passwordHash(passwordEncoder.encode(password))
                    .role(role)
                    .agence(agence)
                    .domaine(domaine)
                    .build();

            utilisateurRepository.save(user);
            log.info("Created user: {} with role {}", username, roleLabel);
        }
    }
}
