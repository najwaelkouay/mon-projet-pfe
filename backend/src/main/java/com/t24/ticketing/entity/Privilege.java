package com.t24.ticketing.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "privilege")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Privilege {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true)
    private String name;
}
