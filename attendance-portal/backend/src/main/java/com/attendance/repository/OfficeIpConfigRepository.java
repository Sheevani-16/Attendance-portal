package com.attendance.repository;

import com.attendance.model.OfficeIpConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface OfficeIpConfigRepository extends JpaRepository<OfficeIpConfig, Long> {

    // Find by IP address
    Optional<OfficeIpConfig> findByIpAddress(String ipAddress);

    // Get all active IPs
    List<OfficeIpConfig> findByActiveTrue();

    // Check if IP exists
    boolean existsByIpAddress(String ipAddress);
}
