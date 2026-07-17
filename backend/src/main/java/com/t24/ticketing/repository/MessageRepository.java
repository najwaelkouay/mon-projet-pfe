package com.t24.ticketing.repository;

import com.t24.ticketing.entity.Message;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Integer> {
    List<Message> findByIncidentIdOrderByCreatedAtAsc(Integer incidentId);

    @Modifying
    @Query("delete from Message m where m.sender.id = :userId")
    void deleteBySenderId(@Param("userId") Integer userId);
}
