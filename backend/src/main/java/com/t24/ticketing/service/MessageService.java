package com.t24.ticketing.service;

import com.t24.ticketing.dto.MessageCreateDTO;
import com.t24.ticketing.dto.MessageDTO;
import com.t24.ticketing.entity.Incident;
import com.t24.ticketing.entity.IncidentStatus;
import com.t24.ticketing.entity.Message;
import com.t24.ticketing.entity.Utilisateur;
import com.t24.ticketing.repository.IncidentRepository;
import com.t24.ticketing.repository.MessageRepository;
import com.t24.ticketing.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final IncidentRepository incidentRepository;
    private final UtilisateurRepository utilisateurRepository;

    @Transactional
    public MessageDTO postMessage(MessageCreateDTO dto) {
        Utilisateur sender = getCurrentUser();

        Incident incident = incidentRepository.findById(dto.getIncidentId())
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));

        assertParticipant(incident, sender);

        if (incident.getStatus() == IncidentStatus.CLOTURE) {
            throw new IllegalArgumentException("La discussion est fermée : le ticket est clôturé");
        }

        Message message = Message.builder()
                .content(dto.getContent())
                .incident(incident)
                .sender(sender)
                .attachment(dto.getAttachment())
                .createdAt(LocalDateTime.now())
                .build();

        return mapToDto(messageRepository.save(message));
    }

    @Transactional(readOnly = true)
    public List<MessageDTO> getMessagesForIncident(Integer incidentId) {
        Utilisateur current = getCurrentUser();
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));

        assertParticipant(incident, current);

        return messageRepository.findByIncidentIdOrderByCreatedAtAsc(incidentId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private Utilisateur getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return utilisateurRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private void assertParticipant(Incident incident, Utilisateur user) {
        String role = user.getRole().getLabel();
        if ("ADMIN_DSI".equals(role)) {
            return;
        }
        boolean isCreator = incident.getCreatedBy() != null
                && incident.getCreatedBy().getId().equals(user.getId());
        boolean isHandler = incident.getHandledBy() != null
                && incident.getHandledBy().getId().equals(user.getId());
        if (!isCreator && !isHandler) {
            throw new IllegalArgumentException("Vous ne participez pas à cette discussion");
        }
    }

    private MessageDTO mapToDto(Message m) {
        MessageDTO dto = new MessageDTO();
        dto.setId(m.getId());
        dto.setContent(m.getContent());
        dto.setCreatedAt(m.getCreatedAt());
        dto.setSenderUsername(m.getSender().getUsername());
        dto.setSenderRole(m.getSender().getRole() != null ? m.getSender().getRole().getLabel() : null);
        dto.setAttachment(m.getAttachment());
        return dto;
    }
}
