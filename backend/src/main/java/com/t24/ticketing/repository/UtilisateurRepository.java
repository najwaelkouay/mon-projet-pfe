package com.t24.ticketing.repository;

import com.t24.ticketing.entity.Utilisateur;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Integer> {
    @EntityGraph(attributePaths = {"role", "role.privileges", "agence", "domaine"})
    Optional<Utilisateur> findByUsername(String username);

    Optional<Utilisateur> findByEmail(String email);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    java.util.List<com.t24.ticketing.entity.Utilisateur> findAllByDomaine_Id(Integer domaineId);

    boolean existsByAgence_Id(Integer agenceId);

    long countByAgence_Id(Integer agenceId);
}
