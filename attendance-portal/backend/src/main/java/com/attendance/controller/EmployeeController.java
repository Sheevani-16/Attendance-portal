package com.attendance.controller;

import com.attendance.model.Employee;
import com.attendance.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    @Autowired
    private EmployeeService employeeService;

    // ── GET /api/employees ─────────────────────────────────────────────────
    // Admin: get all employees
    @GetMapping
    public ResponseEntity<List<Employee>> getAllEmployees() {
        return ResponseEntity.ok(employeeService.getAllEmployees());
    }

    // ── GET /api/employees/active ──────────────────────────────────────────
    // Get only active employees
    @GetMapping("/active")
    public ResponseEntity<List<Employee>> getActiveEmployees() {
        return ResponseEntity.ok(employeeService.getActiveEmployees());
    }

    // ── POST /api/employees ────────────────────────────────────────────────
    // Admin: add a new employee
    // Body: { "name": "...", "email": "...", "password": "...", "department": "..." }
    @PostMapping
    public ResponseEntity<Map<String, Object>> addEmployee(@RequestBody Employee employee) {
        Map<String, Object> response = new HashMap<>();
        try {
            Employee saved = employeeService.addEmployee(employee);
            response.put("success", true);
            response.put("message", "Employee added successfully");
            response.put("employee", saved);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    // ── PUT /api/employees/{id}/deactivate ─────────────────────────────────
    // Admin: deactivate an employee
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<Map<String, Object>> deactivateEmployee(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Employee emp = employeeService.deactivateEmployee(id);
            response.put("success", true);
            response.put("message", "Employee deactivated");
            response.put("employee", emp);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
