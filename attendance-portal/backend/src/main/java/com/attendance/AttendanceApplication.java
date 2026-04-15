package com.attendance;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import java.util.TimeZone;

@SpringBootApplication
public class AttendanceApplication {
    public static void main(String[] args) {
        // Force India Standard Time across the entire application
        // This fixes date mismatch when server uses UTC but users are in IST (UTC+5:30)
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Kolkata"));
        SpringApplication.run(AttendanceApplication.class, args);
    }
}