package com.t24.ticketing.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.List;

@Data
public class RoleCreateDTO {
    @NotBlank(message = "Label is required")
    private String label;
    private List<Integer> privilegeIds;
}
