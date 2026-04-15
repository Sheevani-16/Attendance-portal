import React, { useState, useEffect } from "react";
import { markLogin, markLogoff, getTodayRecord, getMyHistory } from "../services/api";
 
const fmt = (t) => (t ? t.substring(0, 5) : "—");
 
// Toast notification component
function Toast({ msg, onClose }) {
  if (!msg.text) return null;
  const icons = { success: "✅", error: "❌", info: "ℹ️", warning: "⚠️" };
  return (
    <div style={{
      position: "fixed", top: 24, right: 24, zIndex: 9999,
      background: msg.type === "success" ? "#166534" :
                  msg.type === "error"   ? "#7f1d1d" :
                  msg.type === "warning" ? "#78350f" : "#1e3a5f",
      border: `1px solid ${
                  msg.type === "success" ? "rgba(34,197,94,0.4)" :
                  msg.type === "error"   ? "rgba(239,68,68,0.4)" :
                  msg.type === "warning" ? "rgba(245,158,11,0.4)" : "rgba(59,130,246,0.4)"}`,
      borderRadius: 12, padding: "14px 20px",
      display: "flex", alignItems: "flex-start", gap: 12,
      maxWidth: 380, boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      animation: "slideIn 0.3s ease",
    }}>
      <span style={{ fontSize: 18, marginTop: 1 }}>{icons[msg.type]}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: "#fff", marginBottom: 2 }}>
          {msg.type === "success" ? "Success" :
           msg.type === "error"   ? "Error" :
           msg.type === "warning" ? "Warning" : "Info"}
        </div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", lineHeight: 1.5 }}>
          {msg.text}
        </div>
      </div>
      <button onClick={onClose} style={{
        background: "none", border: "none", color: "rgba(255,255,255,0.5)",
        cursor: "pointer", fontSize: 16, padding: 0, lineHeight: 1,
      }}>✕</button>
    </div>
  );
}
 
function EmployeeDashboard({ user }) {
  const [tab,         setTab]         = useState("mark");
  const [selType,     setSelType]     = useState("");
  const [todayRecord, setTodayRecord] = useState(null);
  const [history,     setHistory]     = useState([]);
  const [msg,         setMsg]         = useState({ text: "", type: "" });
  const [loading,     setLoading]     = useState(false);
  const [initLoading, setInitLoading] = useState(true);
 
  useEffect(() => {
    loadToday();
    loadHistory();
  }, []);
 
  const loadToday = async () => {
    setInitLoading(true);
    setTodayRecord(null);
    try {
      const res = await getTodayRecord(user.id);
      if (res.data.hasRecord && res.data.attendance) {
        setTodayRecord(res.data.attendance);
      } else {
        setTodayRecord(null);
      }
    } catch (e) {
      console.error("loadToday failed:", e);
      setTodayRecord(null);
    } finally {
      setInitLoading(false);
    }
  };
 
  const loadHistory = async () => {
    try {
      const res = await getMyHistory(user.id);
      setHistory(res.data.history || []);
    } catch (e) {
      console.error("loadHistory failed:", e);
    }
  };
 
  const flash = (text, type) => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 5000);
  };
 
  const handleLogin = async () => {
    if (!selType) {
      flash("Please select Office or Work From Home before marking attendance.", "warning");
      return;
    }
    setLoading(true);
    try {
      const res = await markLogin(user.id, selType);
      if (res.data.success) {
        setTodayRecord(res.data.attendance);
        if (!res.data.alreadyMarked) {
          const typeLabel = selType === "OFFICE" ? "Office" : "Work From Home";
          flash(`🎉 Attendance marked! You are checked in as ${typeLabel}.`, "success");
        }
        loadHistory();
      }
    } catch (e) {
      const raw = e.response?.data?.message || "";
      if (raw.includes("office WiFi") || raw.includes("IP_NOT_OFFICE")) {
        flash("🚫 You are not connected to the office WiFi. Please connect to office WiFi to mark Office attendance, or choose Work From Home instead.", "error");
      } else if (raw.includes("ALREADY_MARKED") || raw.includes("already marked")) {
        flash("ℹ️ You have already marked attendance today. Refreshing your record…", "info");
        loadToday();
      } else {
        flash(raw || "Something went wrong. Please try again.", "error");
      }
    } finally {
      setLoading(false);
    }
  };
 
  const handleLogoff = async () => {
    setLoading(true);
    try {
      const res = await markLogoff(user.id);
      if (res.data.success) {
        setTodayRecord(res.data.attendance);
        flash(`👋 Logged off successfully! You worked ${res.data.attendance?.hoursWorked || ""}. Have a great day!`, "success");
        loadHistory();
      }
    } catch (e) {
      const raw = e.response?.data?.message || "";
      if (raw.includes("already logged off")) {
        flash("ℹ️ You have already logged off today.", "info");
        loadToday();
      } else if (raw.includes("No login record")) {
        flash("⚠️ No login found for today. Please mark your login first.", "warning");
      } else if (raw.includes("NanoOfSecond") || raw.includes("Invalid value")) {
        flash("⚠️ A technical error occurred. Please ask admin to check the server.", "error");
      } else {
        flash(raw || "Something went wrong. Please try again.", "error");
      }
    } finally {
      setLoading(false);
    }
  };
 
  const loggedIn  = !!todayRecord;
  const loggedOff = todayRecord?.logoffTime != null;
  const today     = new Date().toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
 
  return (
    <div className="page">
      {/* Toast notification */}
      <Toast msg={msg} onClose={() => setMsg({ text: "", type: "" })} />
 
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(40px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
 
      <div className="page-header">
        <h1>Hello, {user.name.split(" ")[0]} 👋</h1>
        <p>{today} &nbsp;·&nbsp; {user.department || "Employee"}</p>
      </div>
 
      <div className="tabs">
        <button className={`tab ${tab === "mark"    ? "active" : ""}`} onClick={() => setTab("mark")}>Mark Attendance</button>
        <button className={`tab ${tab === "history" ? "active" : ""}`} onClick={() => setTab("history")}>My History</button>
      </div>
 
      {tab === "mark" && (
        <>
          {/* Today status card */}
          <div className="card">
            <div className="card-header"><span className="icon">📊</span> Today's Status</div>
 
            {initLoading ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--muted)", fontSize: 13 }}>
                <div style={{ width: 16, height: 16, border: "2px solid var(--muted)", borderTopColor: "var(--green)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                Loading your attendance record…
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              </div>
            ) : loggedIn ? (
              <>
                <div className="today-grid">
                  <div className="today-cell">
                    <div className="tc-lbl">Type</div>
                    <div className="tc-val">
                      <span className={`badge badge-${todayRecord.attendanceType?.toLowerCase()}`}>
                        {todayRecord.attendanceType === "OFFICE" ? "🏢 Office" : "🏠 WFH"}
                      </span>
                    </div>
                  </div>
                  <div className="today-cell">
                    <div className="tc-lbl">Login Time</div>
                    <div className="tc-val" style={{ color: "var(--green)" }}>{fmt(todayRecord.loginTime)}</div>
                  </div>
                  <div className="today-cell">
                    <div className="tc-lbl">Logoff Time</div>
                    <div className="tc-val">{fmt(todayRecord.logoffTime)}</div>
                  </div>
                  <div className="today-cell">
                    <div className="tc-lbl">Hours Worked</div>
                    <div className="tc-val" style={{ color: loggedOff ? "var(--green)" : "var(--amber)" }}>
                      {todayRecord.hoursWorked || "In progress…"}
                    </div>
                  </div>
                </div>
                {!loggedOff && (
                  <div className="alert alert-info" style={{ marginBottom: 0, marginTop: 14 }}>
                    🟢 You are currently checked in. Remember to log off at the end of your day!
                  </div>
                )}
                {loggedOff && (
                  <div className="alert alert-success" style={{ marginBottom: 0, marginTop: 14 }}>
                    🎉 Great work today! Your attendance is complete. See you tomorrow!
                  </div>
                )}
              </>
            ) : (
              <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                📋 You haven't marked attendance yet today. Please mark your login below.
              </div>
            )}
          </div>
 
          {/* Action card */}
          <div className="card">
            <div className="card-header"><span className="icon">✅</span> Mark Attendance</div>
 
            {/* Not logged in today */}
            {!initLoading && !loggedIn && (
              <>
                <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>
                  Where are you working from today?
                </p>
                <div className="type-row">
                  <div className={`type-card ${selType === "OFFICE" ? "sel-office" : ""}`} onClick={() => setSelType("OFFICE")}>
                    <div className="tc-icon">🏢</div>
                    <div className="tc-label">Office</div>
                    <div className="tc-sub">Requires office WiFi</div>
                  </div>
                  <div className={`type-card ${selType === "WFH" ? "sel-wfh" : ""}`} onClick={() => setSelType("WFH")}>
                    <div className="tc-icon">🏠</div>
                    <div className="tc-label">Work From Home</div>
                    <div className="tc-sub">No WiFi restriction</div>
                  </div>
                </div>
                {!selType && (
                  <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>
                    👆 Select a location above to enable login
                  </p>
                )}
                <button className="btn btn-green" onClick={handleLogin} disabled={loading || !selType}>
                  {loading ? (
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 14, height: 14, border: "2px solid rgba(0,0,0,0.3)", borderTopColor: "#000", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                      Marking…
                    </span>
                  ) : "✅ Mark Login"}
                </button>
              </>
            )}
 
            {/* Logged in, not logged off */}
            {!initLoading && loggedIn && !loggedOff && (
              <>
                <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>
                  You logged in at <strong style={{ color: "var(--green)" }}>{fmt(todayRecord.loginTime)}</strong>. Ready to wrap up?
                </p>
                <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>
                  Click below when you are done for the day to record your logoff time and hours worked.
                </p>
                <button className="btn btn-red" onClick={handleLogoff} disabled={loading}>
                  {loading ? (
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                      Marking logoff…
                    </span>
                  ) : "🔴 Mark Logoff"}
                </button>
              </>
            )}
 
            {/* All done */}
            {!initLoading && loggedIn && loggedOff && (
              <div style={{ textAlign: "center", padding: "16px 0" }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>🎉</div>
                <p style={{ fontSize: 15, color: "var(--green)", fontWeight: 700 }}>All done for today!</p>
                <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>
                  You worked <strong style={{ color: "var(--white)" }}>{todayRecord.hoursWorked}</strong> today. Come back tomorrow!
                </p>
              </div>
            )}
          </div>
        </>
      )}
 
      {tab === "history" && (
        <div className="card">
          <div className="card-header"><span className="icon">📋</span> Attendance History</div>
          {history.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">📭</div>
              No attendance records found yet.
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th><th>Type</th><th>Login</th>
                    <th>Logoff</th><th>Hours Worked</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(r => (
                    <tr key={r.id}>
                      <td style={{ fontFamily: "var(--mono)", fontSize: 12 }}>{r.date}</td>
                      <td>
                        <span className={`badge badge-${r.attendanceType?.toLowerCase()}`}>
                          {r.attendanceType === "OFFICE" ? "🏢 Office" : "🏠 WFH"}
                        </span>
                      </td>
                      <td style={{ fontFamily: "var(--mono)" }}>{fmt(r.loginTime)}</td>
                      <td style={{ fontFamily: "var(--mono)" }}>{fmt(r.logoffTime)}</td>
                      <td style={{ color: r.hoursWorked ? "var(--green)" : "var(--amber)", fontWeight: 600 }}>
                        {r.hoursWorked || "—"}
                      </td>
                      <td><span className={`badge badge-${r.status?.toLowerCase()}`}>{r.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
 
export default EmployeeDashboard;