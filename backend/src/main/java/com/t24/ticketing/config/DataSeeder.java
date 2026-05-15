package com.t24.ticketing.config;

import com.t24.ticketing.entity.Agence;
import com.t24.ticketing.entity.Role;
import com.t24.ticketing.entity.Utilisateur;
import com.t24.ticketing.repository.AgenceRepository;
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
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // Create default Agence if not exists
        Agence agence = agenceRepository.findByCode("SIEGE").orElseGet(() -> {
            Agence a = Agence.builder()
                    .code("SIEGE")
                    .nom("Agence Siège Centrale")
                    .ville("Alger")
                    .build();
            return agenceRepository.save(a);
        });

        // Ensure essential roles exist
        ensureRole("ADMIN_DSI");
        ensureRole("SUPPORT_PROD");
        ensureRole("AGENCE_SIEGE");
        ensureRole("MANAGE_USERS");

        // Seed Admin DSI
        seedUser("admin_dsi", "admin@t24bank.dz", "Admin@1234", "ADMIN_DSI", agence);
        // Seed Support Prod
        seedUser("support_prod", "support@t24bank.dz", "Support@1234", "SUPPORT_PROD", agence);
        // Seed Agence User
        seedUser("agence_user", "agence@t24bank.dz", "Agence@1234", "AGENCE_SIEGE", agence);
        // Seed RH user (manage users)
        seedUser("rh_user", "rh@t24bank.dz", "Rh@1234", "MANAGE_USERS", agence);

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

    private void seedUser(String username, String email, String password, String roleLabel, Agence agence) {
        if (!utilisateurRepository.existsByUsername(username)) {
            Role role = roleRepository.findByLabel(roleLabel)
                    .orElseThrow(() -> new RuntimeException("Role not found: " + roleLabel));

            Utilisateur user = Utilisateur.builder()
                    .username(username)
                    .email(email)
                    .passwordHash(passwordEncoder.encode(password))
                    .role(role)
                    .agence(agence)
                    .build();

            utilisateurRepository.save(user);
            log.info("Created user: {} with role {}", username, roleLabel);
        }
    }
}
