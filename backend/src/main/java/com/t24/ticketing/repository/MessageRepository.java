package com.t24.ticketing.repository;

import com.t24.ticketing.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Integer> {
    List<Message> findByIncidentIdOrderByCreatedAtAsc(Integer incidentId);
}
