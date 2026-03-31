package com.t24.ticketing.dto;

import lombok.Data;

@Data
public class KnowledgeBaseRexDTO {
    private Integer id;
    private String errorCodeT24;
    private String solutionText;
    private String scriptContent;
    private String attachment;
}
