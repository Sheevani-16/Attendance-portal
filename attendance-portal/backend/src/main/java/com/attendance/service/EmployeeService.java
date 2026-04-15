package com.attendance.service;

import com.attendance.model.Employee;
import com.attendance.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    // ── LOGIN ──────────────────────────────────────────────────────────────
    // Check email + password and return employee if valid
    public Optional<Employee> login(String email, String password) {
//        Optional<Employee> emp = employeeRepository.findByEmail(email);
//        if (emp.isPresent() && emp.get().getPassword().equals(password) && emp.get().isActive()) {
//            return emp;
//        }
//        return Optional.empty();
//    }
        return employeeRepository.findByEmail(email)
                .filter(emp -> emp.getPassword().equals(password) && emp.isActive());
    }


    // ── ADD EMPLOYEE (Admin only) ──────────────────────────────────────────
    public Employee addEmployee(Employee employee) {
        if (employeeRepository.existsByEmail(employee.getEmail())) {
            throw new RuntimeException("Email already registered: " + employee.getEmail());
        }
        employee.setRole("EMPLOYEE"); // Always add as EMPLOYEE role
        employee.setActive(true);
        return employeeRepository.save(employee);
    }

    // ── GET ALL EMPLOYEES (Admin view) ─────────────────────────────────────
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // ── GET ACTIVE EMPLOYEES ───────────────────────────────────────────────
    public List<Employee> getActiveEmployees() {
        return employeeRepository.findByActiveTrue();
    }

    // ── GET EMPLOYEE BY ID ─────────────────────────────────────────────────
    public Optional<Employee> getById(Long id) {
        return employeeRepository.findById(id);
    }

    // ── DEACTIVATE EMPLOYEE ────────────────────────────────────────────────
    public Employee deactivateEmployee(Long id) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found: " + id));
        emp.setActive(false);
        return employeeRepository.save(emp);
    }
}
