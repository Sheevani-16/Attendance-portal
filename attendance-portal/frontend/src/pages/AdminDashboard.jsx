import React, { useState, useEffect } from "react";
import {
  getAllEmployees, addEmployee, deactivateEmployee,
  getAllAttendance, getAttendanceByDate,
  getAllIpConfigs, addIpConfig, deleteIpConfig,
} from "../services/api";
 
const fmt = (t) => (t ? t.substring(0, 5) : "—");
 
// ─────────────────────────────────────────────────
// EXPORT TO EXCEL — uses SheetJS (loaded from CDN)
// ─────────────────────────────────────────────────
const exportToExcel = (records, filename = "attendance_report") => {
  // Dynamically load SheetJS if not already loaded
  const load = (cb) => {
    if (window.XLSX) { cb(); return; }
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    s.onload = cb;
    document.head.appendChild(s);
  };
 
  load(() => {
    const XLSX = window.XLSX;
 
    // Format data rows
    const rows = records.map((r, i) => ({
      "#":            i + 1,
      "Employee Name": r.employee?.name || "",
      "Department":   r.employee?.department || "",
      "Date":         r.date,
      "Type":         r.attendanceType === "OFFICE" ? "Office" : "WFH",
      "Login Time":   fmt(r.loginTime),
      "Logoff Time":  fmt(r.logoffTime),
      "Hours Worked": r.hoursWorked || "—",
      "Status":       r.status || "",
      "IP Address":   r.ipAddress || "",
    }));
 
    const ws = XLSX.utils.json_to_sheet(rows);
 
    // Column widths
    ws["!cols"] = [
      { wch: 4 }, { wch: 22 }, { wch: 16 }, { wch: 14 },
      { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 14 },
      { wch: 10 }, { wch: 18 },
    ];
 
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Attendance");
 
    // Add employees summary sheet
    XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split("T")[0]}.xlsx`);
  });
};
 
// ─────────────────────────────────────────────────
// EXPORT TO PDF — uses browser print with styled table
// ─────────────────────────────────────────────────
const exportToPdf = (records, dateLabel = "") => {
  const rows = records.map((r, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${r.employee?.name || ""}</td>
      <td>${r.employee?.department || "—"}</td>
      <td>${r.date}</td>
      <td>${r.attendanceType === "OFFICE" ? "Office" : "WFH"}</td>
      <td>${fmt(r.loginTime)}</td>
      <td>${fmt(r.logoffTime)}</td>
      <td><strong>${r.hoursWorked || "—"}</strong></td>
      <td>${r.status || ""}</td>
    </tr>
  `).join("");
 
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8"/>
      <title>Attendance Report</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; font-size: 12px; color: #111; padding: 24px; }
        .header { margin-bottom: 20px; border-bottom: 2px solid #1a237e; padding-bottom: 12px; }
        .header h1 { font-size: 20px; color: #1a237e; }
        .header p  { font-size: 12px; color: #666; margin-top: 4px; }
        .meta { display: flex; gap: 24px; margin-bottom: 16px; font-size: 12px; color: #555; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #1a237e; color: white; padding: 8px 10px; text-align: left; font-size: 11px; }
        td { padding: 7px 10px; border-bottom: 1px solid #e0e0e0; font-size: 11px; }
        tr:nth-child(even) td { background: #f5f5f5; }
        .footer { margin-top: 20px; font-size: 11px; color: #888; text-align: right; }
        @media print {
          body { padding: 0; }
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🏢 Unique Hire — Attendance Report</h1>
        <p>${dateLabel ? `Report for: ${dateLabel}` : "All Records"} &nbsp;|&nbsp; Generated: ${new Date().toLocaleString("en-IN")}</p>
      </div>
      <div class="meta">
        <span>Total Records: <strong>${records.length}</strong></span>
        <span>Office: <strong>${records.filter(r => r.attendanceType === "OFFICE").length}</strong></span>
        <span>WFH: <strong>${records.filter(r => r.attendanceType === "WFH").length}</strong></span>
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th><th>Employee</th><th>Department</th><th>Date</th>
            <th>Type</th><th>Login</th><th>Logoff</th><th>Hours Worked</th><th>Status</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="footer">Unique Hire Attendance System &nbsp;|&nbsp; Confidential</div>
    </body>
    </html>
  `;
 
  const win = window.open("", "_blank");
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); }, 500);
};
 
// ─────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────
function AdminDashboard({ user }) {
  const [tab, setTab] = useState("employees");
 
  // employees
  const [employees, setEmployees] = useState([]);
  const [newEmp, setNewEmp]       = useState({ name:"", email:"", password:"", department:"" });
  const [empMsg, setEmpMsg]       = useState({ text:"", type:"" });
 
  // attendance
  const [records, setRecords]       = useState([]);
  const [filterDate, setFilterDate] = useState("");
  const [attMsg, setAttMsg]         = useState("");
  const [dateLabel, setDateLabel]   = useState("");
 
  // ip config
  const [ipList, setIpList]   = useState([]);
  const [newIp, setNewIp]     = useState({ label:"", ipAddress:"" });
  const [ipMsg, setIpMsg]     = useState({ text:"", type:"" });
 
  useEffect(() => {
    if (tab === "employees")  loadEmployees();
    if (tab === "attendance") loadAllAttendance();
    if (tab === "ipconfig")   loadIpList();
  }, [tab]);
 
  const flash = (setter, text, type) => {
    setter({ text, type });
    setTimeout(() => setter({ text:"", type:"" }), 5000);
  };
 
  // ── EMPLOYEES ──
  const loadEmployees = async () => {
    try { const r = await getAllEmployees(); setEmployees(r.data); } catch(e) {}
  };
  const handleAddEmp = async (e) => {
    e.preventDefault();
    try {
      const r = await addEmployee(newEmp);
      if (r.data.success) {
        flash(setEmpMsg, "✅ Employee added successfully!", "success");
        setNewEmp({ name:"", email:"", password:"", department:"" });
        loadEmployees();
      } else flash(setEmpMsg, r.data.message, "error");
    } catch(e) { flash(setEmpMsg, e.response?.data?.message || "Error adding employee", "error"); }
  };
  const handleDeactivate = async (id, name) => {
    if (!window.confirm(`Deactivate ${name}? They won't be able to login.`)) return;
    try { await deactivateEmployee(id); flash(setEmpMsg, `${name} has been deactivated.`, "success"); loadEmployees(); }
    catch(e) { flash(setEmpMsg, "Error deactivating.", "error"); }
  };
 
  // ── ATTENDANCE ──
  const loadAllAttendance = async () => {
    try {
      const r = await getAllAttendance();
      setRecords(r.data.records || []);
      setDateLabel("");
      setAttMsg("");
    } catch(e) {}
  };
  const handleDateFilter = async () => {
    if (!filterDate) { loadAllAttendance(); return; }
    try {
      const r = await getAttendanceByDate(filterDate);
      setRecords(r.data.records || []);
      setDateLabel(filterDate);
      setAttMsg(`Showing ${r.data.records?.length || 0} record(s) for ${filterDate}`);
    } catch(e) {}
  };
 
  // ── IP CONFIG ──
  const loadIpList = async () => {
    try { const r = await getAllIpConfigs(); setIpList(r.data); } catch(e) {}
  };
  const handleAddIp = async (e) => {
    e.preventDefault();
    try {
      const r = await addIpConfig(newIp.label, newIp.ipAddress);
      if (r.data.success) { flash(setIpMsg, "✅ IP added successfully!", "success"); setNewIp({ label:"", ipAddress:"" }); loadIpList(); }
      else flash(setIpMsg, r.data.message, "error");
    } catch(e) { flash(setIpMsg, e.response?.data?.message || "Error", "error"); }
  };
  const handleDelIp = async (id, ip) => {
    if (!window.confirm(`Remove IP ${ip}?`)) return;
    try { await deleteIpConfig(id); flash(setIpMsg, "IP removed.", "success"); loadIpList(); }
    catch(e) { flash(setIpMsg, "Error removing IP.", "error"); }
  };
 
  // stats
  const today     = new Date().toISOString().split("T")[0];
  const todayRecs = records.filter(r => r.date === today);
 
  return (
    <div className="page">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Manage employees, attendance records and office IP settings.</p>
      </div>
 
      {/* Stats */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-num">{employees.length}</div>
          <div className="stat-label">Total employees</div>
        </div>
        <div className="stat-card green">
          <div className="stat-num">{employees.filter(e=>e.active).length}</div>
          <div className="stat-label">Active employees</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-num">{todayRecs.filter(r=>r.attendanceType==="OFFICE").length}</div>
          <div className="stat-label">Office today</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-num">{todayRecs.filter(r=>r.attendanceType==="WFH").length}</div>
          <div className="stat-label">WFH today</div>
        </div>
      </div>
 
      {/* Tabs */}
      <div className="tabs">
        <button className={`tab ${tab==="employees"  ? "active":""}`} onClick={()=>setTab("employees")}>Employees</button>
        <button className={`tab ${tab==="attendance" ? "active":""}`} onClick={()=>setTab("attendance")}>Attendance Records</button>
        <button className={`tab ${tab==="ipconfig"   ? "active":""}`} onClick={()=>setTab("ipconfig")}>Office IP Config</button>
      </div>
 
      {/* ════ EMPLOYEES TAB ════ */}
      {tab === "employees" && (
        <>
          <div className="card">
            <div className="card-header"><span className="icon">➕</span> Add New Employee</div>
            {empMsg.text && <div className={`alert alert-${empMsg.type}`}>{empMsg.text}</div>}
            <form onSubmit={handleAddEmp}>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">Full name</label>
                  <input className="form-input" value={newEmp.name} onChange={e=>setNewEmp({...newEmp,name:e.target.value})} required placeholder="e.g. Ravi Kumar" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-input" type="email" value={newEmp.email} onChange={e=>setNewEmp({...newEmp,email:e.target.value})} required placeholder="ravi@uniquehire.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className="form-input" type="password" value={newEmp.password} onChange={e=>setNewEmp({...newEmp,password:e.target.value})} required placeholder="Set a password" />
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <input className="form-input" value={newEmp.department} onChange={e=>setNewEmp({...newEmp,department:e.target.value})} placeholder="e.g. Engineering" />
                </div>
              </div>
              <button type="submit" className="btn btn-green">Add Employee</button>
            </form>
          </div>
 
          <div className="card">
            <div className="card-header"><span className="icon">👥</span> All Employees ({employees.length})</div>
            {employees.length === 0 ? (
              <div className="empty"><div className="empty-icon">👥</div>No employees yet.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Department</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {employees.map((e,i)=>(
                      <tr key={e.id}>
                        <td style={{color:"var(--muted)",fontSize:12}}>{i+1}</td>
                        <td style={{fontWeight:600}}>{e.name}</td>
                        <td style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--muted)"}}>{e.email}</td>
                        <td>{e.department||"—"}</td>
                        <td><span className={`badge ${e.role==="ADMIN"?"badge-admin":"badge-office"}`}>{e.role}</span></td>
                        <td><span className={`badge badge-${e.active?"active":"inactive"}`}>{e.active?"Active":"Inactive"}</span></td>
                        <td>
                          {e.active && e.role!=="ADMIN" && (
                            <button className="btn btn-ghost btn-sm" onClick={()=>handleDeactivate(e.id,e.name)}>Deactivate</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
 
      {/* ════ ATTENDANCE TAB ════ */}
      {tab === "attendance" && (
        <div className="card">
          <div className="card-header"><span className="icon">📋</span> Attendance Records</div>
 
          {/* Filter + Export buttons row */}
          <div style={{ display:"flex", gap:10, alignItems:"flex-end", marginBottom:16, flexWrap:"wrap" }}>
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Filter by date</label>
              <input
                type="date"
                className="form-input"
                style={{ width:"auto" }}
                value={filterDate}
                onChange={e=>setFilterDate(e.target.value)}
              />
            </div>
            <button className="btn btn-blue btn-sm" onClick={handleDateFilter}>Filter</button>
            <button className="btn btn-ghost btn-sm" onClick={()=>{ setFilterDate(""); loadAllAttendance(); }}>Reset</button>
 
            {/* ── EXPORT BUTTONS ── */}
            <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
              <button
                className="btn btn-ghost btn-sm"
                style={{ borderColor:"rgba(34,197,94,0.4)", color:"var(--green)" }}
                onClick={() => exportToExcel(records, filterDate ? `attendance_${filterDate}` : "attendance_all")}
                disabled={records.length === 0}
                title="Download as Excel file"
              >
                📊 Export Excel
              </button>
              <button
                className="btn btn-ghost btn-sm"
                style={{ borderColor:"rgba(239,68,68,0.4)", color:"#fca5a5" }}
                onClick={() => exportToPdf(records, dateLabel)}
                disabled={records.length === 0}
                title="Open print preview as PDF"
              >
                📄 Export PDF
              </button>
            </div>
          </div>
 
          {attMsg && <div className="alert alert-info">{attMsg}</div>}
 
          {records.length === 0 ? (
            <div className="empty"><div className="empty-icon">📭</div>No records found.</div>
          ) : (
            <>
              {/* Record count */}
              <p style={{ fontSize:12, color:"var(--muted)", marginBottom:12 }}>
                Showing <strong style={{color:"var(--white)"}}>{records.length}</strong> records
                &nbsp;·&nbsp; Office: <strong style={{color:"var(--blue)"}}>{records.filter(r=>r.attendanceType==="OFFICE").length}</strong>
                &nbsp;·&nbsp; WFH: <strong style={{color:"var(--green)"}}>{records.filter(r=>r.attendanceType==="WFH").length}</strong>
              </p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>#</th><th>Date</th><th>Employee</th><th>Dept</th>
                      <th>Type</th><th>Login</th><th>Logoff</th>
                      <th>Hours Worked</th><th>Status</th><th>IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r,i)=>(
                      <tr key={r.id}>
                        <td style={{color:"var(--muted)",fontSize:12}}>{i+1}</td>
                        <td style={{fontFamily:"var(--mono)",fontSize:12}}>{r.date}</td>
                        <td style={{fontWeight:600}}>{r.employee?.name}</td>
                        <td style={{color:"var(--muted)",fontSize:12}}>{r.employee?.department||"—"}</td>
                        <td><span className={`badge badge-${r.attendanceType?.toLowerCase()}`}>{r.attendanceType==="OFFICE"?"🏢 Office":"🏠 WFH"}</span></td>
                        <td style={{fontFamily:"var(--mono)"}}>{fmt(r.loginTime)}</td>
                        <td style={{fontFamily:"var(--mono)"}}>{fmt(r.logoffTime)}</td>
                        <td style={{color:r.hoursWorked?"var(--green)":"var(--amber)",fontWeight:600}}>{r.hoursWorked||"In progress"}</td>
                        <td><span className={`badge badge-${r.status?.toLowerCase()}`}>{r.status}</span></td>
                        <td style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--muted)"}}>{r.ipAddress||"—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
 
      {/* ════ IP CONFIG TAB ════ */}
      {tab === "ipconfig" && (
        <>
          <div className="card">
            <div className="card-header"><span className="icon">🌐</span> Add Office IP</div>
            <div className="alert alert-info" style={{marginBottom:16}}>
              Only employees on these IPs can mark <strong>Office</strong> attendance. WFH is always unrestricted.
              Your home IP <code style={{fontFamily:"var(--mono)"}}>175.101.17.82</code> is pre-loaded for testing.
            </div>
            {ipMsg.text && <div className={`alert alert-${ipMsg.type}`}>{ipMsg.text}</div>}
            <form onSubmit={handleAddIp}>
              <div className="form-grid" style={{marginBottom:16}}>
                <div className="form-group">
                  <label className="form-label">Label</label>
                  <input className="form-input" value={newIp.label} onChange={e=>setNewIp({...newIp,label:e.target.value})} required placeholder="e.g. Main Office WiFi" />
                </div>
                <div className="form-group">
                  <label className="form-label">Public IP Address</label>
                  <input className="form-input" value={newIp.ipAddress} onChange={e=>setNewIp({...newIp,ipAddress:e.target.value})} required placeholder="e.g. 183.82.108.74" style={{fontFamily:"var(--mono)"}} />
                </div>
              </div>
              <button type="submit" className="btn btn-green">Add IP</button>
            </form>
          </div>
 
          <div className="card">
            <div className="card-header"><span className="icon">📡</span> Registered IPs ({ipList.length})</div>
            {ipList.length === 0 ? (
              <div className="empty"><div className="empty-icon">📡</div>No IPs configured.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>#</th><th>Label</th><th>IP Address</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {ipList.map((c,i)=>(
                      <tr key={c.id}>
                        <td style={{color:"var(--muted)",fontSize:12}}>{i+1}</td>
                        <td>{c.label}</td>
                        <td style={{fontFamily:"var(--mono)",fontWeight:600,color:"var(--green)"}}>{c.ipAddress}</td>
                        <td><span className={`badge badge-${c.active?"active":"inactive"}`}>{c.active?"Active":"Inactive"}</span></td>
                        <td>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{color:"var(--red)",borderColor:"rgba(239,68,68,0.3)"}}
                            onClick={()=>handleDelIp(c.id,c.ipAddress)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
 
export default AdminDashboard;