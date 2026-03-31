package com.t24.ticketing.repository;

import com.t24.ticketing.entity.IncidentType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface IncidentTypeRepository extends JpaRepository<IncidentType, Integer> {
    Optional<IncidentType> findByName(String name);
}
