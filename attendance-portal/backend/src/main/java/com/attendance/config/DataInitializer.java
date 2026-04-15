package com.attendance.config;

import com.attendance.model.Employee;
import com.attendance.repository.EmployeeRepository;
import com.attendance.repository.OfficeIpConfigRepository;
import com.attendance.model.OfficeIpConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

//    @Override
//    public void run(String... args) throws Exception {
//
//        // ── CREATE DEFAULT ADMIN ───────────────────────────────────────────
//        // Only creates if no admin exists yet
//        if (!employeeRepository.existsByEmail("admin@uniquehire.com")) {
//            Employee admin = new Employee();
//            admin.setName("Admin");
//            admin.setEmail("admin@uniquehire.com");
//            admin.setPassword("admin123");   // Change this in production!
//            admin.setRole("ADMIN");
//            admin.setDepartment("Management");
//            admin.setActive(true);
//            employeeRepository.save(admin);
//            System.out.println("✅ Default Admin created: admin@uniquehire.com / admin123");
//        }
//
//        // ── ADD OFFICE IP ADDRESS ──────────────────────────────────────────
//        String[] officeIps = {
//                "183.82.108.74",
//                "183.82.98.77"
//        };
//        for (String ip : officeIps) {
//            if (!officeIpConfigRepository.existsByIpAddress(ip)) {
//                OfficeIpConfig config = new OfficeIpConfig();
//                config.setLabel("Unique Hire Office WiFi");
//                config.setIpAddress(ip);
//                config.setActive(true);
//                officeIpConfigRepository.save(config);
//
//                System.out.println("✅ Office IP registered: " + ip);
//            }
//        }
//    }
//}
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private OfficeIpConfigRepository officeIpConfigRepository;

    @Value("${app.init.enabled:false}")
    private boolean initEnabled;

    @Value("${app.office.ips}")
    private String officeIps;

    @Value("${app.default.admin.email}")
    private String adminEmail;

    @Value("${app.default.admin.password}")
    private String adminPassword;

    @Override
    public void run(String... args) {

        if (!initEnabled) return;

        if (!employeeRepository.existsByEmail(adminEmail)) {
            Employee admin = new Employee();
            admin.setName("Admin");
            admin.setEmail(adminEmail);
            admin.setPassword(adminPassword);
            admin.setRole("ADMIN");
            admin.setDepartment("Management");
            admin.setActive(true);
            employeeRepository.save(admin);
        }

        String[] ips = officeIps.split(",");
        for (String ip : ips) {
            if (!officeIpConfigRepository.existsByIpAddress(ip.trim())) {
                OfficeIpConfig config = new OfficeIpConfig();
                config.setLabel("Office WiFi");
                config.setIpAddress(ip.trim());
                config.setActive(true);
                officeIpConfigRepository.save(config);
            }
        }
    }
}