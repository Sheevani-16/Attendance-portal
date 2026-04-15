// src/services/api.js
// All API calls to the Spring Boot backend live here
// Backend runs on http://localhost:8080

import axios from "axios";

const BASE_URL = "http://localhost:8080/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ─────────────────────────────────────────────────
// HELPER: Get real public IP of this machine
// Uses free ipify.org API - no key needed
// This is the IP your WiFi router shows to the internet
// ─────────────────────────────────────────────────
export const getMyPublicIp = async () => {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    return data.ip; // e.g. "175.101.17.82"
  } catch (err) {
    console.error("Could not fetch public IP:", err);
    return "unknown";
  }
};

// ─────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────
export const loginUser = (email, password) =>
  api.post("/auth/login", { email, password });

// ─────────────────────────────────────────────────
// EMPLOYEES
// ─────────────────────────────────────────────────
export const getAllEmployees = () => api.get("/employees");
export const addEmployee = (data) => api.post("/employees", data);
export const deactivateEmployee = (id) => api.put(`/employees/${id}/deactivate`);

// ─────────────────────────────────────────────────
// ATTENDANCE
// ─────────────────────────────────────────────────

// Mark login - fetches real public IP first, sends as X-Client-IP header
// This fixes the 0:0:0:0:0:0:0:1 (IPv6 localhost) problem
export const markLogin = async (employeeId, attendanceType) => {
  const publicIp = await getMyPublicIp();
  console.log("Your detected public IP:", publicIp);
  return api.post(
    "/attendance/login",
    { employeeId, attendanceType },
    { headers: { "X-Client-IP": publicIp } }
  );
};

export const markLogoff = (employeeId) =>
  api.post("/attendance/logoff", { employeeId });

export const getTodayRecord = (employeeId) =>
  api.get(`/attendance/today/${employeeId}`);

export const getMyHistory = (employeeId) =>
  api.get(`/attendance/history/${employeeId}`);

export const getAllAttendance = () => api.get("/attendance/all");

export const getAttendanceByDate = (date) =>
  api.get(`/attendance/date?date=${date}`);

// ─────────────────────────────────────────────────
// IP CONFIG
// ─────────────────────────────────────────────────
export const getAllIpConfigs = () => api.get("/ip-config");
export const addIpConfig = (label, ipAddress) =>
  api.post("/ip-config", { label, ipAddress });
export const deleteIpConfig = (id) => api.delete(`/ip-config/${id}`);
