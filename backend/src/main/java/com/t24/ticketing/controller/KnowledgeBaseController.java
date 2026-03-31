package com.t24.ticketing.controller;

import com.t24.ticketing.dto.KnowledgeBaseRexCreateDTO;
import com.t24.ticketing.dto.KnowledgeBaseRexDTO;
import com.t24.ticketing.service.KnowledgeBaseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/knowledge-base")
@RequiredArgsConstructor
public class KnowledgeBaseController {

    private final KnowledgeBaseService kbService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPPORT_PROD', 'ADMIN_DSI', 'SUPPORT_USER')")
    public ResponseEntity<KnowledgeBaseRexDTO> createRex(@Valid @RequestBody KnowledgeBaseRexCreateDTO dto) {
        return ResponseEntity.ok(kbService.createRex(dto));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('SUPPORT_PROD', 'ADMIN_DSI', 'SUPPORT_USER')")
    public ResponseEntity<KnowledgeBaseRexDTO> findByErrorCode(@RequestParam String errorCode) {
        return ResponseEntity.ok(kbService.findByErrorCode(errorCode));
    }
}
