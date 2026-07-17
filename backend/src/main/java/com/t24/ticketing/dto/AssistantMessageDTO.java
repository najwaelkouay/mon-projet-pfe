package com.t24.ticketing.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AssistantMessageDTO {
    /** "user" or "model" */
    private String role;
    private String text;
}
