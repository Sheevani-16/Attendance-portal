import React, { useState, useEffect } from "react";
import { isMobile } from "react-device-detect"; // Imported the library
import LoginPage         from "./pages/LoginPage";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import AdminDashboard    from "./pages/AdminDashboard";
import Navbar            from "./components/Navbar";
import "./styles/global.css";

function App() {
  // ==========================================
  // 1. DEVICE & SCREEN SIZE DETECTION
  // ==========================================
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsSmallScreen(window.innerWidth < 1024);
    };
    
    checkScreenSize(); // Check on initial load
    window.addEventListener("resize", checkScreenSize); // Listen for resizes
    
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // ==========================================
  // 2. AUTHENTICATION & SESSION LOGIC
  // ==========================================
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  // Every time someone logs in, generate a new unique key
  // This forces React to FULLY DESTROY and RECREATE the dashboard
  const [sessionKey, setSessionKey] = useState(() => Date.now());

  const handleLogin = (u) => {
    localStorage.setItem("user", JSON.stringify(u));
    setSessionKey(Date.now()); // new key = new component = fresh fetch
    setUser(u);
  };

  const handleSignout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  // ==========================================
  // 3. RENDER LOGIC
  // ==========================================

  // Guard Clause 1: Block Mobile / Small Screens completely
  if (isMobile || isSmallScreen) {
    return (
      <div style={{ padding: "50px", textAlign: "center", fontFamily: "sans-serif" }}>
        <h2>Desktop Screen Required</h2>
        <p>This application requires a desktop computer with a minimum screen width of 1024px.</p>
      </div>
    );
  }

  // Guard Clause 2: If not logged in, show Login
  if (!user) return <LoginPage onLogin={handleLogin} />;

  // Main Render: Authorized Desktop User
  return (
    <>
      <Navbar user={user} onSignout={handleSignout} />
      {user.role === "ADMIN"
        ? <AdminDashboard    key={sessionKey} user={user} />
        : <EmployeeDashboard key={sessionKey} user={user} />
      }
    </>
  );
}

export default App;
