#!/bin/bash
# start-frontend.sh — Run this to start React frontend
# Usage: bash start-frontend.sh

echo "======================================"
echo "  Starting Attendance Frontend"
echo "  React app on http://localhost:3000"
echo "======================================"

cd frontend
npm install
npm start
