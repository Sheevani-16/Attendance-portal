package com.attendance.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "attendance")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Which employee
    @ManyToOne
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    // Date of attendance
    @Column(nullable = false)
    private LocalDate date;

    // Login time
    private LocalTime loginTime;

    // Logoff time (null until they log off)
    private LocalTime logoffTime;

    // Total hours worked (calculated after logoff)
    private String hoursWorked;

    // Type: "OFFICE" or "WFH"
    @Column(nullable = false)
    private String attendanceType;

    // IP address used during login (stored for record)
    private String ipAddress;

    // Status: "PRESENT", "WFH"
    private String status;
}
