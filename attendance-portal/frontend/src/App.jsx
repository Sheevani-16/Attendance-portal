import React, { useState } from "react";
import LoginPage         from "./pages/LoginPage";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import AdminDashboard    from "./pages/AdminDashboard";
import Navbar            from "./components/Navbar";
import "./styles/global.css";
 
function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
 
  // Every time someone logs in, generate a new unique key
  // This forces React to FULLY DESTROY and RECREATE the dashboard
  // so useEffect always runs fresh and fetches latest data from backend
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
 
  if (!user) return <LoginPage onLogin={handleLogin} />;
 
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