package com.t24.ticketing.repository;

import com.t24.ticketing.entity.Domaine;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface DomaineRepository extends JpaRepository<Domaine, Integer> {
    Optional<Domaine> findByName(String name);

    boolean existsByNameIgnoreCase(String name);
}
