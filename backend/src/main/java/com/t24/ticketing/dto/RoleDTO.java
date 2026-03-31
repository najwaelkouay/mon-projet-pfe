package com.t24.ticketing.dto;

import lombok.Data;
import java.util.List;

@Data
public class RoleDTO {
    private Integer id;
    private String label;
    private List<String> privileges;
}
