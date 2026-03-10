package com.t24.ticketing.repository;

import com.t24.ticketing.entity.Incident;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Integer> {
    Optional<Incident> findByReference(String reference);

    List<Incident> findByCreatedById(Integer utilisateurId);
}
