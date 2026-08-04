import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import StatusBadge from "@/components/StatusBadge";
import { Wrench, Plus, ClipboardList, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { apiService } from "@/services/api";
import { MaintenanceLog } from "@/services/types";

if (typeof document !== "undefined") {
  const id = "civi-maint-v2";
  if (!document.getElementById(id)) {
    const s = document.createElement("style"); s.id = id;
    s.textContent = `
      * { font-family:'Inter',sans-serif; box-sizing:border-box; }
      @keyframes ring-out { 0%{transform:scale(1);opacity:0.7} 100%{transform:scale(2.6);opacity:0} }
      @keyframes tableRowReveal { to { opacity:1; transform:translateX(0); } }
      @keyframes cardFadeIn { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      .live-dot{width:7px;height:7px;border-radius:50%;background:#4ade80;position:relative;display:inline-block;flex-shrink:0;}
      .live-dot::after{content:'';position:absolute;inset:0;border-radius:50%;background:#4ade80;animation:ring-out 1.8s ease-out infinite;}
      .stat-card {
        transition: transform 0.3s cubic-bezier(0.22,1,0.36,1), box-shadow 0.3s cubic-bezier(0.22,1,0.36,1), border-color 0.3s ease, background 0.3s ease;
        cursor: default;
        will-change: transform;
      }
      .stat-card:hover { transform: translateY(-5px) scale(1.03); }
      .db-card { transition:transform 0.2s,box-shadow 0.2s,border-color 0.2s; }
      .db-card:hover { transform:translateY(-2px); box-shadow:0 16px 40px rgba(0,0,0,0.6) !important; border-color:rgba(255,255,255,0.18) !important; }
      .db-scroll::-webkit-scrollbar{width:4px} .db-scroll::-webkit-scrollbar-track{background:transparent} .db-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.12);border-radius:4px}
      .maint-row { border-bottom:1px solid rgba(255,255,255,0.06); opacity:0; transform:translateX(-12px); }
      .maint-row:hover { background:rgba(255,255,255,0.04) !important; }
      .add-btn {
        display:flex; align-items:center; gap:8px;
        padding:9px 18px; border-radius:10px; border:none; cursor:pointer;
        background:linear-gradient(135deg,#22d3ee,#3b82f6);
        color:#fff; font-size:13px; font-weight:700;
        transition:opacity 0.2s, transform 0.2s;
      }
      .add-btn:hover { opacity:0.88; transform:translateY(-1px); }
      .add-btn:active { transform:scale(0.97); }
    `;
    document.head.appendChild(s);
  }
}

const Maintenance = () => {
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiService.getMaintenanceLogs();
        setLogs(data);
      } catch (e) { console.error(e); }
      finally { setTimeout(() => setIsLoading(false), 600); }
    })();
  }, []);

  const handleAddLog = async () => {
    const newLog = await apiService.addMaintenanceLog({
      nodeId: "NODE-001", issue: "Scheduled maintenance",
      actionTaken: "System inspection completed", technician: "New Technician",
      date: new Date().toISOString().split("T")[0], status: "Pending",
    });
    setLogs(prev => [...prev, newLog]);
  };

  const pending   = logs.filter(l => l.status.toLowerCase() === "pending").length;
  const completed = logs.filter(l => l.status.toLowerCase() === "completed").length;
  const inProg    = logs.filter(l => l.status.toLowerCase() === "in-progress").length;

  // ── EXACT same stat card definition pattern as Dashboard ──
  const statCards = [
    { title: "Total Logs",    value: logs.length, icon: ClipboardList, color: "#60a5fa", border: "rgba(96,165,250,0.3)",  bg: "rgba(96,165,250,0.12)"  },
    { title: "Completed",     value: completed,   icon: CheckCircle,   color: "#4ade80", border: "rgba(74,222,128,0.3)",  bg: "rgba(74,222,128,0.12)"  },
    { title: "In Progress",   value: inProg,      icon: Wrench,        color: "#22d3ee", border: "rgba(34,211,238,0.3)",  bg: "rgba(34,211,238,0.12)"  },
    { title: "Pending",       value: pending,     icon: Clock,         color: "#fbbf24", border: "rgba(251,191,36,0.3)",  bg: "rgba(251,191,36,0.12)"  },
    { title: "Critical",      value: logs.filter(l => l.status.toLowerCase() === "critical").length,
                                                  icon: AlertTriangle, color: "#f87171", border: "rgba(248,113,113,0.3)", bg: "rgba(248,113,113,0.12)" },
  ];

  const CARD: React.CSSProperties = {
    borderRadius: 14, background: "#0f1c30",
    border: "1px solid rgba(255,255,255,0.12)",
    boxShadow: "0 2px 20px rgba(0,0,0,0.5)",
    position: "relative", overflow: "hidden",
  };

  return (
    <Layout>
      <div
        style={{ height: "calc(100vh - 56px)", background: "#080f1e" }}
        className="flex flex-col overflow-hidden relative z-10 pt-16 px-4 gap-3"
      >

        {/* ── PINNED HEADER (exact Dashboard pattern) ── */}
        <div className="flex-shrink-0" style={{ borderRadius: 16, background: "#0f1c30", border: "1px solid rgba(255,255,255,0.12)", boxShadow: "0 4px 32px rgba(0,0,0,0.6)", paddingBottom: 14, overflow: "hidden" }}>

          {/* Rainbow bar */}
          <div style={{ height: 2, background: "linear-gradient(90deg,#60a5fa,#22d3ee,#4ade80,#fbbf24,#f87171)" }} />

          {/* Title row */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px 6px" }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(251,191,36,0.15)", border: "1px solid rgba(251,191,36,0.35)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Wrench size={19} color="#fbbf24" />
            </div>
            <div>
              <h1 style={{ fontSize: 21, fontWeight: 800, color: "#ffffff", margin: 0, letterSpacing: "-0.02em" }}>Maintenance</h1>
              <p style={{ color: "#4a7a9b", fontSize: 12, margin: 0, fontWeight: 500 }}>Track maintenance and repair logs</p>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
             <div style={{ display: "flex", alignItems: "center", gap: 7, background: "rgba(74,222,128,0.13)", border: "1px solid rgba(74,222,128,0.35)", borderRadius: 20, padding: "4px 12px", whiteSpace: "nowrap" }}>
                <span className="live-dot" />
                <span style={{ color: "#4ade80", fontSize: 12, fontWeight: 700 }}>Live</span>
              </div>
              <button className="add-btn" onClick={handleAddLog}>
                <Plus size={15} /> Add Log
              </button>
            </div>
          </div>

          {/* ── STAT CARDS — exact same structure as Dashboard ── */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 px-3 mt-2">
            {statCards.map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.title}
                  className="stat-card"
                  style={{
                    borderRadius: 12,
                    background: `linear-gradient(180deg, ${c.bg}, rgba(0,0,0,0.45))`,
                    border: `1px solid ${c.border}`,
                    padding: "13px 15px",
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background = `${c.color}22`;
                    el.style.borderColor = `${c.color}80`;
                    el.style.boxShadow = `0 0 0 1px ${c.color}25, 0 8px 20px ${c.color}30, 0 20px 40px rgba(0,0,0,.55)`;
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background = `linear-gradient(180deg, ${c.bg}, rgba(0,0,0,0.45))`;
                    el.style.borderColor = c.border;
                    el.style.boxShadow = "";
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ color: "#6b8faa", fontSize: 11, fontWeight: 600 }}>{c.title}</div>
                      <div style={{ color: "#ffffff", fontSize: 28, fontWeight: 800 }}>{c.value}</div>
                    </div>
                    <div style={{ width: 34, height: 34, borderRadius: 9, background: `${c.color}28`, border: `1px solid ${c.color}50`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon size={17} color={c.color} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── SCROLLABLE CONTENT ── */}
        <div className="flex-1 overflow-y-auto min-h-0 pb-4 db-scroll">

          {/* Table card */}
          <div className="db-card" style={CARD}>

            {/* Card header */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(96,165,250,0.15)", border: "1px solid rgba(96,165,250,0.35)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <ClipboardList size={15} color="#60a5fa" />
              </div>
              <div>
                <h2 style={{ color: "#ffffff", fontWeight: 700, fontSize: 15, margin: 0 }}>Maintenance Logs</h2>
                <p style={{ color: "#4a7a9b", fontSize: 12, margin: 0, fontWeight: 500 }}>{logs.length} total records</p>
              </div>
            </div>

            {isLoading ? (
              <div style={{ padding: 48, textAlign: "center", color: "#4a7a9b", fontSize: 14 }}>Loading maintenance logs...</div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                      {["Node ID", "Issue", "Action Taken", "Technician", "Date", "Status"].map(h => (
                        <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: "#3a6080", fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log, i) => (
                      <tr
                        key={log.id}
                        className="maint-row"
                        style={{ animation: `tableRowReveal 0.4s cubic-bezier(0.22,1,0.36,1) ${i * 55 + 150}ms forwards` }}
                      >
                        <td style={{ padding: "11px 14px", color: "#7c9eff", fontSize: 13, fontWeight: 800, fontFamily: "monospace" }}>{log.nodeId}</td>
                        <td style={{ padding: "11px 14px", color: "#b0cfe8", fontSize: 13, fontWeight: 600 }}>{log.issue}</td>
                        <td style={{ padding: "11px 14px", color: "#6b8faa", fontSize: 13, fontWeight: 500 }}>{log.actionTaken}</td>
                        <td style={{ padding: "11px 14px", color: "#b0cfe8", fontSize: 13, fontWeight: 600 }}>{log.technician}</td>
                        <td style={{ padding: "11px 14px", color: "#4a7a9b", fontSize: 12, fontWeight: 500 }}>{log.date}</td>
                        <td style={{ padding: "11px 14px" }}><StatusBadge status={log.status.toLowerCase() as any} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Maintenance;
