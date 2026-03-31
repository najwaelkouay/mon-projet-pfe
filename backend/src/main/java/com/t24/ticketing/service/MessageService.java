package com.t24.ticketing.service;

import com.t24.ticketing.dto.MessageCreateDTO;
import com.t24.ticketing.dto.MessageDTO;
import com.t24.ticketing.entity.Incident;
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
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Utilisateur sender = utilisateurRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Incident incident = incidentRepository.findById(dto.getIncidentId())
                .orElseThrow(() -> new IllegalArgumentException("Incident not found"));

        Message message = Message.builder()
                .content(dto.getContent())
                .incident(incident)
                .sender(sender)
                .attachment(dto.getAttachment())
                .createdAt(LocalDateTime.now())
                .build();

        return mapToDto(messageRepository.save(message));
    }

    public List<MessageDTO> getMessagesForIncident(Integer incidentId) {
        return messageRepository.findByIncidentIdOrderByCreatedAtAsc(incidentId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private MessageDTO mapToDto(Message m) {
        MessageDTO dto = new MessageDTO();
        dto.setId(m.getId());
        dto.setContent(m.getContent());
        dto.setCreatedAt(m.getCreatedAt());
        dto.setSenderUsername(m.getSender().getUsername());
        dto.setAttachment(m.getAttachment());
        return dto;
    }
}
