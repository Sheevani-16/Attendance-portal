package com.attendance.controller;

import com.attendance.model.Employee;
import com.attendance.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private EmployeeService employeeService;

    // ── POST /api/auth/login ───────────────────────────────────────────────
    // Body: { "email": "...", "password": "..." }
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        Optional<Employee> emp = employeeService.login(email, password);

        if (emp.isPresent()) {
            Employee e = emp.get();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Login successful");
            // Return basic user info (no JWT - keeping it simple)
            Map<String, Object> user = new HashMap<>();
            user.put("id", e.getId());
            user.put("name", e.getName());
            user.put("email", e.getEmail());
            user.put("role", e.getRole());
            user.put("department", e.getDepartment());
            response.put("user", user);
            return ResponseEntity.ok(response);
        } else {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Invalid email or password");
            return ResponseEntity.status(401).body(response);
        }
    }
}
