package com.attendance.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "employees")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    // ROLE: "ADMIN" or "EMPLOYEE"
    @Column(nullable = false)
    private String role;

    // Department of employee
    private String department;

    // Active or not (admin can deactivate)
    @Column(nullable = false)
    private boolean active = true;
}
