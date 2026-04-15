package com.attendance.service;

import com.attendance.model.Attendance;
import com.attendance.model.Employee;
import com.attendance.model.OfficeIpConfig;
import com.attendance.repository.AttendanceRepository;
import com.attendance.repository.OfficeIpConfigRepository;
import com.attendance.util.ErrorMessages;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.Duration;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private OfficeIpConfigRepository officeIpConfigRepository;

    private static final Logger log = LoggerFactory.getLogger(AttendanceService.class);

    public boolean isOfficeIp(String clientIp) {
        return officeIpConfigRepository.findByActiveTrue()
                .stream()
                .anyMatch(ip -> ip.getIpAddress().equals(clientIp));
    }

    public Attendance markLogin(Employee employee, String type, String ip) {

        LocalDate today = LocalDate.now();

        if (attendanceRepository.findByEmployeeAndDate(employee, today).isPresent()) {
            throw new RuntimeException(ErrorMessages.ALREADY_MARKED);
        }

        if ("OFFICE".equals(type) && !isOfficeIp(ip)) {
            throw new RuntimeException(ErrorMessages.IP_NOT_OFFICE);
        }

        Attendance a = new Attendance();
        a.setEmployee(employee);
        a.setDate(today);
        a.setLoginTime(LocalTime.now().truncatedTo(ChronoUnit.SECONDS));
        a.setAttendanceType(type);
        a.setIpAddress(ip);
        a.setStatus("OFFICE".equals(type) ? "PRESENT" : "WFH");

        log.info("Login: {} IP: {}", employee.getEmail(), ip);

        return attendanceRepository.save(a);
    }

    public Attendance markLogoff(Employee employee) {

        Attendance a = attendanceRepository
                .findByEmployeeAndDate(employee, LocalDate.now())
                .orElseThrow(() -> new RuntimeException("NO_LOGIN"));

        if (a.getLogoffTime() != null) {
            throw new RuntimeException("ALREADY_LOGOFF");
        }

        LocalTime login = a.getLoginTime().truncatedTo(ChronoUnit.SECONDS);
        LocalTime logoff = LocalTime.now().truncatedTo(ChronoUnit.SECONDS);

        long seconds = Duration.between(login, logoff).getSeconds();
        if (seconds < 0) seconds += 86400;

        long h = seconds / 3600;
        long m = (seconds % 3600) / 60;

        a.setLogoffTime(logoff);
        a.setHoursWorked(h + "h " + m + "m");

        return attendanceRepository.save(a);
    }
    // ── GET TODAY'S STATUS ─────────────────────────────────────────────────
    public Optional<Attendance> getTodayRecord(Employee employee) {
        return attendanceRepository.findByEmployeeAndDate(employee, LocalDate.now());
    }

    // ── GET EMPLOYEE HISTORY ───────────────────────────────────────────────
    public List<Attendance> getEmployeeHistory(Employee employee) {
        return attendanceRepository.findByEmployeeOrderByDateDesc(employee);
    }

    // ── ADMIN: GET ALL RECORDS ─────────────────────────────────────────────
    public List<Attendance> getAllRecords() {
        return attendanceRepository.findAllByOrderByDateDesc();
    }

    // ── ADMIN: GET RECORDS BY DATE ─────────────────────────────────────────
    public List<Attendance> getRecordsByDate(LocalDate date) {
        return attendanceRepository.findByDateOrderByLoginTimeAsc(date);
    }
}