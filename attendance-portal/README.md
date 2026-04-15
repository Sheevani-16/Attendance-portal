# 🏢 Unique Hire — Attendance Management System

A full-stack attendance marking web application.
- **Backend**: Java Spring Boot (REST API, runs on port 8080)
- **Frontend**: React (runs on port 3000)
- **Database**: PostgreSQL

---

## 📁 Project Structure

```
attendance-app/
├── backend/                  ← Java Spring Boot project
│   ├── pom.xml               ← Maven dependencies
│   └── src/main/java/com/attendance/
│       ├── AttendanceApplication.java   ← Main entry point
│       ├── config/
│       │   ├── CorsConfig.java          ← Allow React to call backend
│       │   └── DataInitializer.java     ← Seeds admin + office IP
│       ├── controller/
│       │   ├── AuthController.java      ← POST /api/auth/login
│       │   ├── EmployeeController.java  ← CRUD for employees
│       │   ├── AttendanceController.java← Mark login/logoff, get records
│       │   └── IpConfigController.java  ← Manage office IPs
│       ├── model/
│       │   ├── Employee.java
│       │   ├── Attendance.java
│       │   └── OfficeIpConfig.java
│       ├── repository/                  ← JPA database queries
│       └── service/                     ← Business logic
│           ├── EmployeeService.java
│           └── AttendanceService.java
│
├── frontend/                 ← React project
│   ├── package.json
│   └── src/
│       ├── App.jsx           ← Main app, login/session handling
│       ├── index.js          ← React entry point
│       ├── services/api.js   ← All API calls (axios)
│       ├── styles/global.css ← All CSS styles
│       ├── components/
│       │   └── Navbar.jsx
│       └── pages/
│           ├── LoginPage.jsx
│           ├── EmployeeDashboard.jsx   ← Employee view
│           └── AdminDashboard.jsx      ← Admin view
│
└── database-setup.sql        ← PostgreSQL setup script
```

---

## 🔑 IP Address Explained Clearly

| IP | What it is | Used for |
|----|-----------|---------|
| `175.101.17.82` | Your HOME IP (currently set as "office" IP for testing) | When you're at home testing, this lets you mark Office attendance |
| `183.82.108.74` | Your actual office public IP | Add this via Admin → IP Config when you go live |

**When to swap:** Once you deploy, go to Admin → Office IP Config → Remove the home IP → Add `183.82.108.74` as the office IP.

---

## ⚡ STEP-BY-STEP: Run Locally

### Prerequisites
- Java 17+ installed → check: `java -version`
- Maven installed → check: `mvn -version`
- Node.js 16+ installed → check: `node -v`
- PostgreSQL installed and running

---

### Step 1: Set up PostgreSQL

Open your terminal and run:
```bash
# Login to postgres
psql -U postgres

# Create the database
CREATE DATABASE attendance_db;

# Exit
\q
```

> The tables will be **automatically created** by Spring Boot on first run. You don't need to create them manually.

---

### Step 2: Configure Database Password

Open `backend/src/main/resources/application.properties` and set YOUR postgres password:

```properties
spring.datasource.username=postgres
spring.datasource.password=YOUR_POSTGRES_PASSWORD_HERE
```

---

### Step 3: Start the Backend (Spring Boot)

```bash
cd attendance-app/backend
mvn spring-boot:run
```

You should see:
```
✅ Default Admin created: admin@uniquehire.com / admin123
✅ Office IP registered: 175.101.17.82
Started AttendanceApplication on port 8080
```

Backend is now running at: http://localhost:8080

---

### Step 4: Start the Frontend (React)

Open a **new terminal window**:

```bash
cd attendance-app/frontend
npm install
npm start
```

React app opens at: http://localhost:3000

---

### Step 5: Login and Test

Open http://localhost:3000

**Admin Login:**
- Email: `admin@uniquehire.com`
- Password: `admin123`

**What admin can do:**
1. Add employees (Employees tab)
2. View all attendance records with date filter
3. Manage office IP addresses

**Employee Login** (after admin adds one):
- Select Office or WFH
- Click Mark Login
- Later click Mark Logoff
- See your history

---

## 🌐 IP Validation — How it Works

```
Employee clicks "Mark Login" → selects "OFFICE"
         ↓
React calls POST /api/attendance/login
         ↓
Spring Boot reads the request's IP address
         ↓
Checks: is this IP in office_ip_config table?
         ↓
YES → Login marked ✅    NO → Error: "Not connected to office WiFi" ❌

If employee selects "WFH" → no IP check, always succeeds ✅
```

---

## 📡 API Endpoints Reference

| Method | URL | What it does |
|--------|-----|-------------|
| POST | `/api/auth/login` | Login with email + password |
| GET | `/api/employees` | Get all employees (admin) |
| POST | `/api/employees` | Add employee (admin) |
| PUT | `/api/employees/{id}/deactivate` | Deactivate employee |
| POST | `/api/attendance/login` | Mark login (with IP check for office) |
| POST | `/api/attendance/logoff` | Mark logoff |
| GET | `/api/attendance/today/{id}` | Today's record for employee |
| GET | `/api/attendance/history/{id}` | Full history for employee |
| GET | `/api/attendance/all` | All records (admin) |
| GET | `/api/attendance/date?date=YYYY-MM-DD` | Records by date (admin) |
| GET | `/api/ip-config` | Get office IPs |
| POST | `/api/ip-config` | Add office IP |
| DELETE | `/api/ip-config/{id}` | Remove office IP |

---

## 🚀 Deploying to Production

### Option A: Render.com (Free, Easiest)

**Backend (Spring Boot):**
1. Push your code to GitHub
2. Go to https://render.com → New → Web Service
3. Connect your GitHub repo
4. Build command: `cd backend && mvn clean package -DskipTests`
5. Start command: `java -jar backend/target/attendance-backend-1.0.0.jar`
6. Add environment variables:
   - `SPRING_DATASOURCE_URL` = your PostgreSQL URL
   - `SPRING_DATASOURCE_USERNAME` = your DB username
   - `SPRING_DATASOURCE_PASSWORD` = your DB password

**Database:**
- Render.com provides free PostgreSQL → New → PostgreSQL

**Frontend (React):**
1. Go to Render → New → Static Site
2. Connect your GitHub repo
3. Build command: `cd frontend && npm install && npm run build`
4. Publish directory: `frontend/build`
5. **Important:** Change `BASE_URL` in `frontend/src/services/api.js` to your Render backend URL:
   ```js
   const BASE_URL = "https://your-backend.onrender.com/api";
   ```

### Option B: Railway.app (Also free)
Same process but at https://railway.app

### Option C: VPS (DigitalOcean/AWS)
1. Install Java, Node, PostgreSQL on server
2. Build jar: `mvn clean package`
3. Run: `java -jar target/attendance-backend-1.0.0.jar`
4. Build React: `npm run build`, serve with nginx

---

## 🔧 Change Office IP (When You Go Live)

1. Login as Admin
2. Go to **Office IP Config** tab
3. Remove `175.101.17.82` (your test home IP)
4. Add `183.82.108.74` with label "Unique Hire Main Office"
5. Done! Now only employees on that office WiFi can mark Office attendance

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---------|---------|
| Backend won't start | Check postgres password in application.properties |
| `CORS error` in browser | Make sure backend is running on port 8080 |
| `npm install` fails | Make sure Node 16+ is installed |
| Can't connect to DB | Make sure PostgreSQL service is running |
| IP check not working | Your IP may be different — check Admin → IP Config |
