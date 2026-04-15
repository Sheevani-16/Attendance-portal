package com.attendance.repository;

import com.attendance.model.Attendance;
import com.attendance.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    // Find all attendance records for a specific employee
    List<Attendance> findByEmployeeOrderByDateDesc(Employee employee);

    // Find today's record for an employee (to check if already logged in)
    Optional<Attendance> findByEmployeeAndDate(Employee employee, LocalDate date);

    // Get all attendance records for admin view
    List<Attendance> findAllByOrderByDateDesc();

    // Get records for a specific date (for admin)
    List<Attendance> findByDateOrderByLoginTimeAsc(LocalDate date);
}
