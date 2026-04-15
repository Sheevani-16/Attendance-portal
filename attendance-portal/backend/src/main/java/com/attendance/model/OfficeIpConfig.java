package com.attendance.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "office_ip_config")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OfficeIpConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Label like "Main Office WiFi", "Branch WiFi"
    @Column(nullable = false)
    private String label;

    // The public IP address of that WiFi
    @Column(nullable = false, unique = true)
    private String ipAddress;

    private boolean active = true;
}
