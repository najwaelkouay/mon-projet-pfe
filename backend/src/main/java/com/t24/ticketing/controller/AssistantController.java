package com.t24.ticketing.controller;

import com.t24.ticketing.dto.AssistantRequest;
import com.t24.ticketing.dto.AssistantResponse;
import com.t24.ticketing.service.AssistantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/assistant")
@RequiredArgsConstructor
public class AssistantController {

    private final AssistantService assistantService;

    @PostMapping("/chat")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<AssistantResponse> chat(@Valid @RequestBody AssistantRequest request) {
        return ResponseEntity.ok(assistantService.chat(request));
    }
}
