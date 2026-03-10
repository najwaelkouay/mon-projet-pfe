package com.t24.ticketing.repository;

import com.t24.ticketing.entity.KnowledgeBaseRex;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface KnowledgeBaseRexRepository extends JpaRepository<KnowledgeBaseRex, Integer> {
    Optional<KnowledgeBaseRex> findByIncidentId(Integer incidentId);

    Optional<KnowledgeBaseRex> findByErrorCodeT24(String errorCodeT24);
}
