-- ================================================================
-- ATTENDANCE SYSTEM - PostgreSQL Database Setup
-- Run this file ONCE before starting the backend
-- ================================================================

-- Step 1: Create the database
-- (Run this in psql as postgres user)
CREATE DATABASE attendance_db;

-- Step 2: Connect to the new database
-- \c attendance_db

-- ================================================================
-- NOTE: Spring Boot with JPA (ddl-auto=update) will automatically
-- create all tables when you first start the backend.
-- You do NOT need to manually create tables.
-- ================================================================

-- However, if you want to create them manually, here they are:

-- EMPLOYEES table
CREATE TABLE IF NOT EXISTS employees (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(255) NOT NULL,
    email      VARCHAR(255) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       VARCHAR(50)  NOT NULL DEFAULT 'EMPLOYEE',
    department VARCHAR(255),
    active     BOOLEAN      NOT NULL DEFAULT TRUE
);

-- ATTENDANCE table
CREATE TABLE IF NOT EXISTS attendance (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES employees(id),
    date            DATE   NOT NULL,
    login_time      TIME,
    logoff_time     TIME,
    hours_worked    VARCHAR(20),
    attendance_type VARCHAR(20) NOT NULL,  -- 'OFFICE' or 'WFH'
    ip_address      VARCHAR(50),
    status          VARCHAR(20)            -- 'PRESENT' or 'WFH'
);

-- OFFICE_IP_CONFIG table
CREATE TABLE IF NOT EXISTS office_ip_config (
    id         BIGSERIAL PRIMARY KEY,
    label      VARCHAR(255) NOT NULL,
    ip_address VARCHAR(100) NOT NULL UNIQUE,
    active     BOOLEAN      NOT NULL DEFAULT TRUE
);

-- ================================================================
-- DEFAULT DATA (Spring Boot DataInitializer does this automatically)
-- But you can also run manually:
-- ================================================================

-- Default admin account
INSERT INTO employees (name, email, password, role, department, active)
VALUES ('Admin', 'admin@uniquehire.com', 'admin123', 'ADMIN', 'Management', TRUE)
ON CONFLICT (email) DO NOTHING;

-- Office IP (your home IP used for testing)
-- CHANGE 175.101.17.82 to your actual office public IP when deploying
INSERT INTO office_ip_config (label, ip_address, active)
VALUES ('Unique Hire Office WiFi', '175.101.17.82', TRUE)
ON CONFLICT (ip_address) DO NOTHING;

-- ================================================================
-- USEFUL QUERIES for admin/checking data
-- ================================================================

-- See all employees:
-- SELECT * FROM employees;

-- See all attendance records with employee names:
-- SELECT a.*, e.name, e.email, e.department
-- FROM attendance a
-- JOIN employees e ON a.employee_id = e.id
-- ORDER BY a.date DESC;

-- See today's attendance:
-- SELECT a.*, e.name FROM attendance a JOIN employees e ON a.employee_id = e.id
-- WHERE a.date = CURRENT_DATE;

-- See registered office IPs:
-- SELECT * FROM office_ip_config;
