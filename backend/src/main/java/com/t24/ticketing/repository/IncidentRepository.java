package com.t24.ticketing.repository;

import com.t24.ticketing.entity.Domaine;
import com.t24.ticketing.entity.Incident;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Integer> {
    Optional<Incident> findByReference(String reference);

    List<Incident> findByCreatedById(Integer utilisateurId);

    @EntityGraph(attributePaths = {"createdBy", "createdBy.agence", "handledBy", "domaine", "type"})
    List<Incident> findByHandledByIdOrderByCreatedAtDesc(Integer handledById);

    @EntityGraph(attributePaths = {"createdBy", "createdBy.agence", "handledBy", "domaine", "type"})
    List<Incident> findByHandledByIsNotNullOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"createdBy", "createdBy.agence", "handledBy", "domaine", "type"})
    List<Incident> findAllByOrderByCreatedAtDesc();

    boolean existsByDomaine_Id(Integer domaineId);

    long countByDomaine_Id(Integer domaineId);

    List<Incident> findByDomaine_Id(Integer domaineId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Incident i SET i.domaine = :target WHERE i.domaine.id = :sourceId")
    int reassignDomaine(@Param("sourceId") Integer sourceId, @Param("target") Domaine target);
}
