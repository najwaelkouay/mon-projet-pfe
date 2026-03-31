package com.t24.ticketing.controller;

import com.t24.ticketing.dto.MessageCreateDTO;
import com.t24.ticketing.dto.MessageDTO;
import com.t24.ticketing.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @PostMapping
    public ResponseEntity<MessageDTO> postMessage(@Valid @RequestBody MessageCreateDTO dto) {
        return ResponseEntity.ok(messageService.postMessage(dto));
    }

    @GetMapping("/incident/{incidentId}")
    public ResponseEntity<List<MessageDTO>> getIncidentMessages(@PathVariable Integer incidentId) {
        return ResponseEntity.ok(messageService.getMessagesForIncident(incidentId));
    }
}
