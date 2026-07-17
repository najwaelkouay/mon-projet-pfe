package com.t24.ticketing.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class MessageDTO {
    private Integer id;
    private String content;
    private LocalDateTime createdAt;
    private String senderUsername;
    private String senderRole;
    private String attachment;
}
