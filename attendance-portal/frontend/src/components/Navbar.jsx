// src/components/Navbar.jsx
import React from "react";

function Navbar({ user, onSignout }) {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="dot"></span>
        Unique Hire
      </div>
      <div className="navbar-right">
        <div className="navbar-user-info">
          <div className="name">{user.name}</div>
          <div className="role">{user.role === "ADMIN" ? "Administrator" : "Employee"}</div>
        </div>
        <button className="btn-signout" onClick={onSignout}>Sign out</button>
      </div>
    </nav>
  );
}

export default Navbar;
