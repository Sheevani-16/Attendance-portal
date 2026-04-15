package com.attendance.controller;

import com.attendance.model.Attendance;
import com.attendance.model.Employee;
import com.attendance.service.AttendanceService;
import com.attendance.service.EmployeeService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private EmployeeService employeeService;

    // ── Helper: extract real client IP ────────────────────────────────────
    // Handles proxy headers, IPv6 localhost, and real public IP from frontend
    private String getClientIp(HttpServletRequest request) {

        // 1. Check if frontend sent the IP explicitly in the request body header
        //    (We handle this via X-Client-IP custom header from React)
        String clientIpHeader = request.getHeader("X-Client-IP");
        if (clientIpHeader != null && !clientIpHeader.isEmpty()) {
            return clientIpHeader.trim();
        }

        // 2. Check X-Forwarded-For (set by proxies/load balancers)
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }

        // 3. Check X-Real-IP
        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isEmpty()) {
            return xRealIp.trim();
        }

        // 4. Fallback to remote address
        String remoteAddr = request.getRemoteAddr();

        // Convert IPv6 localhost (::1 or 0:0:0:0:0:0:0:1) to IPv4 localhost
        if ("0:0:0:0:0:0:0:1".equals(remoteAddr) || "::1".equals(remoteAddr)) {
            return "127.0.0.1";
        }

        return remoteAddr;
    }

    // ── POST /api/attendance/login ─────────────────────────────────────────
    // Mark attendance login
    // Body: { "employeeId": 1, "attendanceType": "OFFICE" }
    //        attendanceType = "OFFICE" or "WFH"
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> markLogin(
            @RequestBody Map<String, Object> body,
            HttpServletRequest request) {

        Map<String, Object> response = new HashMap<>();
        try {
            Long employeeId = Long.valueOf(body.get("employeeId").toString());
            String attendanceType = body.get("attendanceType").toString();

            Employee employee = employeeService.getById(employeeId)
                    .orElseThrow(() -> new RuntimeException("Employee not found"));

            // Get the client's public IP
            String clientIp = getClientIp(request);

            Attendance attendance = attendanceService.markLogin(employee, attendanceType, clientIp);

            response.put("success", true);
            response.put("message", "Login marked successfully!");
            response.put("attendance", formatAttendance(attendance));
            response.put("detectedIp", clientIp);
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            response.put("success", false);

            // If already marked today — return the existing record so frontend shows logoff button
            if ("ALREADY_MARKED".equals(e.getMessage())) {
                Employee emp = employeeService.getById(
                        Long.valueOf(body.get("employeeId").toString())
                ).orElseThrow(() -> new RuntimeException("Employee not found"));
                attendanceService.getTodayRecord(emp).ifPresent(existing -> {
                    response.put("attendance", formatAttendance(existing));
                });
                response.put("success", true);
                response.put("alreadyMarked", true);
                response.put("message", "You have already marked attendance today.");
                return ResponseEntity.ok(response);
            }
            // Special message for IP validation failure
            if ("IP_NOT_OFFICE".equals(e.getMessage())) {
                response.put("message", "You are not connected to the office WiFi. Please connect to office WiFi to mark Office attendance, or choose WFH.");
            } else {
                response.put("message", e.getMessage());
            }
            return ResponseEntity.badRequest().body(response);
        }
    }

    // ── POST /api/attendance/logoff ────────────────────────────────────────
    // Mark attendance logoff
    // Body: { "employeeId": 1 }
    @PostMapping("/logoff")
    public ResponseEntity<Map<String, Object>> markLogoff(@RequestBody Map<String, Object> body) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long employeeId = Long.valueOf(body.get("employeeId").toString());
            Employee employee = employeeService.getById(employeeId)
                    .orElseThrow(() -> new RuntimeException("Employee not found"));

            Attendance attendance = attendanceService.markLogoff(employee);

            response.put("success", true);
            response.put("message", "Logoff marked. Have a great day!");
            response.put("attendance", formatAttendance(attendance));
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    // ── GET /api/attendance/today/{employeeId} ─────────────────────────────
    // Get today's record for employee (to show current status)
    @GetMapping("/today/{employeeId}")
    public ResponseEntity<Map<String, Object>> getTodayRecord(@PathVariable Long employeeId) {
        Map<String, Object> response = new HashMap<>();
        Employee employee = employeeService.getById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        Optional<Attendance> record = attendanceService.getTodayRecord(employee);
        response.put("success", true);
        response.put("hasRecord", record.isPresent());
        record.ifPresent(a -> response.put("attendance", formatAttendance(a)));
        return ResponseEntity.ok(response);
    }

    // ── GET /api/attendance/history/{employeeId} ───────────────────────────
    // Get full history for an employee
    @GetMapping("/history/{employeeId}")
    public ResponseEntity<Map<String, Object>> getHistory(@PathVariable Long employeeId) {
        Map<String, Object> response = new HashMap<>();
        Employee employee = employeeService.getById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        List<Attendance> history = attendanceService.getEmployeeHistory(employee);
        List<Map<String, Object>> formatted = new ArrayList<>();
        for (Attendance a : history) {
            formatted.add(formatAttendance(a));
        }
        response.put("success", true);
        response.put("history", formatted);
        return ResponseEntity.ok(response);
    }

    // ── GET /api/attendance/all ────────────────────────────────────────────
    // Admin: get all attendance records
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllRecords() {
        Map<String, Object> response = new HashMap<>();
        List<Attendance> records = attendanceService.getAllRecords();
        List<Map<String, Object>> formatted = new ArrayList<>();
        for (Attendance a : records) {
            formatted.add(formatAttendance(a));
        }
        response.put("success", true);
        response.put("records", formatted);
        return ResponseEntity.ok(response);
    }

    // ── GET /api/attendance/date?date=2025-01-15 ───────────────────────────
    // Admin: get records for a specific date
    @GetMapping("/date")
    public ResponseEntity<Map<String, Object>> getByDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        Map<String, Object> response = new HashMap<>();
        List<Attendance> records = attendanceService.getRecordsByDate(date);
        List<Map<String, Object>> formatted = new ArrayList<>();
        for (Attendance a : records) {
            formatted.add(formatAttendance(a));
        }
        response.put("success", true);
        response.put("records", formatted);
        response.put("date", date.toString());
        return ResponseEntity.ok(response);
    }

    // ── Helper: format attendance object for JSON response ─────────────────
    private Map<String, Object> formatAttendance(Attendance a) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", a.getId());
        map.put("date", a.getDate().toString());
        map.put("loginTime", a.getLoginTime() != null ? a.getLoginTime().toString() : null);
        map.put("logoffTime", a.getLogoffTime() != null ? a.getLogoffTime().toString() : null);
        map.put("hoursWorked", a.getHoursWorked());
        map.put("attendanceType", a.getAttendanceType());
        map.put("status", a.getStatus());
        map.put("ipAddress", a.getIpAddress());
        // Include employee basic info
        Map<String, Object> empInfo = new HashMap<>();
        empInfo.put("id", a.getEmployee().getId());
        empInfo.put("name", a.getEmployee().getName());
        empInfo.put("email", a.getEmployee().getEmail());
        empInfo.put("department", a.getEmployee().getDepartment());
        map.put("employee", empInfo);
        return map;
    }
}
