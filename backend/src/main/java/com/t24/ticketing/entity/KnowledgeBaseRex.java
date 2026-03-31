package com.t24.ticketing.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "knowledge_base_rex")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KnowledgeBaseRex {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "error_code_t24", nullable = false, length = 100)
    private String errorCodeT24;

    @Column(name = "solution_text", columnDefinition = "TEXT", nullable = false)
    private String solutionText;

    @Column(name = "script_content", columnDefinition = "TEXT")
    private String scriptContent;

    @Column(columnDefinition = "TEXT")
    private String attachment;

    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "incident_id", nullable = false, unique = true)
    private Incident incident;
}
