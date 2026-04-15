package com.attendance.repository;

import com.attendance.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    // Find by email (used for login)
    Optional<Employee> findByEmail(String email);

    // Check if email already exists
    boolean existsByEmail(String email);

    // Get all active employees
    List<Employee> findByActiveTrue();
}
