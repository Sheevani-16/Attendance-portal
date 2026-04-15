package com.attendance.controller;

import com.attendance.model.OfficeIpConfig;
import com.attendance.repository.OfficeIpConfigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ip-config")
public class IpConfigController {

    @Autowired
    private OfficeIpConfigRepository officeIpConfigRepository;

    // ── GET /api/ip-config ─────────────────────────────────────────────────
    // Get all office IPs
    @GetMapping
    public ResponseEntity<List<OfficeIpConfig>> getAllIps() {
        return ResponseEntity.ok(officeIpConfigRepository.findAll());
    }

    // ── POST /api/ip-config ────────────────────────────────────────────────
    // Add a new office IP
    // Body: { "label": "Main Office", "ipAddress": "183.82.108.74" }
    @PostMapping
    public ResponseEntity<Map<String, Object>> addIp(@RequestBody OfficeIpConfig config) {
        Map<String, Object> response = new HashMap<>();
        if (officeIpConfigRepository.existsByIpAddress(config.getIpAddress())) {
            response.put("success", false);
            response.put("message", "IP address already exists");
            return ResponseEntity.badRequest().body(response);
        }
        config.setActive(true);
        OfficeIpConfig saved = officeIpConfigRepository.save(config);
        response.put("success", true);
        response.put("message", "IP added successfully");
        response.put("config", saved);
        return ResponseEntity.ok(response);
    }

    // ── DELETE /api/ip-config/{id} ─────────────────────────────────────────
    // Remove an office IP
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteIp(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        officeIpConfigRepository.deleteById(id);
        response.put("success", true);
        response.put("message", "IP removed");
        return ResponseEntity.ok(response);
    }
}
