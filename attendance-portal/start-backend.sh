#!/bin/bash
# start-backend.sh — Run this to start Spring Boot backend
# Usage: bash start-backend.sh

echo "======================================"
echo "  Starting Attendance Backend"
echo "  Spring Boot on http://localhost:8080"
echo "======================================"

cd backend
mvn spring-boot:run
