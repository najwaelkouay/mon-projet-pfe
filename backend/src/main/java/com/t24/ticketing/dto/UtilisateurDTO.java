package com.t24.ticketing.dto;

import lombok.Data;
import java.util.Set;

@Data
public class UtilisateurDTO {
    private Integer id;
    private String username;
    private String email;
    private String agenceCode;
    private String roleLabel;
    private String domaineName;
    private Set<String> privileges;
}
