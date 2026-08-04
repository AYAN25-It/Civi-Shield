import { useState, useEffect } from "react";
import { Bell, Clock, FileDown, MapPin, RefreshCw, Wifi, WifiOff, Activity } from "lucide-react";
import { apiService, type FullSystemSummary } from "@/services/api";
import { Notification } from "@/services/types";
import jsPDF from "jspdf";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "https://civi-shield.onrender.com").replace(/\/$/, "");

if (typeof document !== "undefined") {
  const id = "navbar-v4";
  if (!document.getElementById(id)) {
    const s = document.createElement("style"); s.id = id;
    s.textContent = `
      @keyframes nav-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
      @keyframes glow-strong {
        0%,100%{box-shadow:0 0 8px rgba(74,222,128,0.5),0 0 18px rgba(74,222,128,0.2);border-color:rgba(74,222,128,0.55)}
        50%{box-shadow:0 0 14px rgba(74,222,128,0.9),0 0 28px rgba(74,222,128,0.45);border-color:rgba(74,222,128,0.85)}
      }
      @keyframes glow-weak {
        0%,100%{box-shadow:0 0 8px rgba(251,191,36,0.5),0 0 18px rgba(251,191,36,0.2);border-color:rgba(251,191,36,0.55)}
        50%{box-shadow:0 0 14px rgba(251,191,36,0.9),0 0 28px rgba(251,191,36,0.45);border-color:rgba(251,191,36,0.85)}
      }
      @keyframes glow-off {
        0%,100%{box-shadow:0 0 8px rgba(248,113,113,0.6),0 0 18px rgba(248,113,113,0.3);opacity:1}
        50%{box-shadow:0 0 18px rgba(248,113,113,1),0 0 36px rgba(248,113,113,0.6);opacity:0.65}
      }
      .nav-strong { color:#4ade80 !important; background:rgba(74,222,128,0.1) !important; animation:glow-strong 2s ease-in-out infinite; }
      .nav-weak { color:#fbbf24 !important; background:rgba(251,191,36,0.1) !important; animation:glow-weak 2s ease-in-out infinite; }
      .nav-offline { color:#f87171 !important; background:rgba(248,113,113,0.1) !important; animation:glow-off 1s ease-in-out infinite; }
      .nav-export {
        position:relative; overflow:hidden;
        background:linear-gradient(135deg,#0ea5e9,#06b6d4,#0891b2);
        border:1px solid rgba(6,182,212,0.6) !important;
        transition:all 0.25s cubic-bezier(0.22,1,0.36,1) !important;
      }
      .nav-export:hover { transform:translateY(-2px) scale(1.03) !important; box-shadow:0 6px 20px rgba(6,182,212,0.4) !important; }
      .nav-bell { transition:transform 0.25s; }
      .nav-bell:hover { transform:rotate(-18deg) scale(1.18); }
      .nav-pill {
        display:flex; align-items:center; gap:6px; padding:4px 12px;
        border-radius:9999px; background:rgba(255,255,255,0.05);
        border:1px solid rgba(255,255,255,0.1);
        transition:all 0.22s; cursor:default; font-size:0.78rem;
      }
      .nav-pill:hover { background:rgba(34,211,238,0.1); border-color:rgba(34,211,238,0.3); }
      .nav-pill-btn { cursor:pointer !important; }
      .nav-pill-btn:hover { background:rgba(34,211,238,0.14) !important; }
    `;
    document.head.appendChild(s);
  }
}

function buildReportPdf(summary: FullSystemSummary) {
  const pdf = new jsPDF("p", "mm", "a4");
  const margin = 14;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  let y = 18;

  const addPageIfNeeded = (height = 8) => {
    if (y + height > pageHeight - margin) {
      pdf.addPage();
      y = 18;
    }
  };

  const addLine = (text: string, size = 10, style: "normal" | "bold" = "normal") => {
    pdf.setFont("helvetica", style);
    pdf.setFontSize(size);
    const lines = pdf.splitTextToSize(text, pageWidth - margin * 2);
    lines.forEach((line: string) => {
      addPageIfNeeded(7);
      pdf.text(line, margin, y);
      y += 6;
    });
  };

  const addSection = (title: string) => {
    y += 4;
    addPageIfNeeded(12);
    pdf.setFillColor(12, 24, 45);
    pdf.rect(margin, y - 5, pageWidth - margin * 2, 8, "F");
    pdf.setTextColor(255, 255, 255);
    addLine(title, 11, "bold");
    pdf.setTextColor(0, 0, 0);
    y += 1;
  };

  const addRows = (rows: string[]) => rows.forEach((row) => addLine(row, 9));

  addLine("CIVI-SHIELD Local System Summary", 16, "bold");
  addLine(`Generated: ${summary.generatedAt}`, 10);
  addLine("Mode: Local frontend + Spring Boot backend + MongoDB + WiFi IoT HTTP ingestion.", 10);

  addSection("Overview");
  addRows([
    `Total nodes: ${summary.stats.totalNodes}`,
    `Active nodes: ${summary.stats.activeNodes}`,
    `Water leak alerts: ${summary.stats.waterLeakAlerts}`,
    `Gas leak alerts: ${summary.stats.gasLeakAlerts}`,
    `System health: ${summary.stats.systemHealth}%`,
  ]);

  addSection("Nodes");
  if (summary.nodes.length === 0) addLine("No nodes registered yet.");
  summary.nodes.forEach((node) => addLine(`${node.id} | ${node.zone} | ${node.pipelineType} | ${node.status} | leak ${node.leakScore}% | last seen ${node.lastSeen}`, 8));

  addSection("Alerts");
  if (summary.alerts.length === 0) addLine("No alerts recorded yet.");
  summary.alerts.forEach((alert) => addLine(`${alert.id} | ${alert.nodeId} | ${alert.zone} | ${alert.type} | ${alert.severity} | ${alert.status} | ${alert.timestamp}`, 8));

  addSection("Maintenance");
  if (summary.maintenance.length === 0) addLine("No maintenance records yet.");
  summary.maintenance.forEach((log) => addLine(`${log.id} | ${log.nodeId} | ${log.status} | ${log.technician || "Unassigned"} | ${log.issue || "No issue text"}`, 8));

  addSection("Zone Distribution");
  if (summary.zones.length === 0) addLine("No zones registered yet.");
  summary.zones.forEach((zone) => addLine(`${zone.zone}: ${zone.nodeCount} node(s)`, 8));

  addSection("Leak Detection Trend");
  if (summary.leakTrend.length === 0) addLine("No leak trend data yet.");
  summary.leakTrend.forEach((item) => addLine(`${item.time}: water=${item.water}, gas=${item.gas}`, 8));

  addSection("Leak Score Trend");
  if (summary.scoreTrend.length === 0) addLine("No sensor score trend data yet.");
  summary.scoreTrend.forEach((item) => addLine(`${item.date}: average leak score ${item.score}%`, 8));

  pdf.save("CIVI-SHIELD-Local-System-Summary.pdf");
}

const Navbar = () => {
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [time, setTime] = useState("");
  const [signal, setSignal] = useState<"strong"|"weak"|"offline">("weak");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [exporting, setExporting] = useState(false);

  const loadNotifications = async () => {
    const data = await apiService.getNotifications();
    setNotifs((current) => {
      const seen = new Set<string>();
      return [...current, ...data].filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      }).slice(0, 12);
    });
  };

  useEffect(() => {
    const fn = () => {
      const n = new Date();
      setTime(n.toLocaleDateString("en-IN") + " " + n.toLocaleTimeString("en-IN"));
    };
    fn();
    const t = setInterval(fn, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const checkBackend = async () => {
      const started = Date.now();
      try {
        const response = await fetch(`${API_BASE_URL}/actuator/health`);
        const payload = await response.json();
        const elapsed = Date.now() - started;
        setSignal(response.ok && payload?.status === "UP" ? (elapsed > 1000 ? "weak" : "strong") : "offline");
      } catch {
        setSignal("offline");
      }
    };
    checkBackend();
    const t = setInterval(checkBackend, 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    loadNotifications().catch(console.error);
    const stopRealtime = apiService.subscribeToRealtimeNotifications((notification) => {
      setNotifs((current) => [notification, ...current].slice(0, 12));
      window.dispatchEvent(new CustomEvent("civishield:data-updated"));
    });
    const t = setInterval(() => loadNotifications().catch(console.error), 10000);
    return () => {
      stopRealtime();
      clearInterval(t);
    };
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const t = setInterval(() => window.dispatchEvent(new CustomEvent("civishield:data-updated")), 10000);
    return () => clearInterval(t);
  }, [autoRefresh]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const summary = await apiService.getFullSystemSummary();
      buildReportPdf(summary);
    } catch (e) {
      console.error("Export failed:", e);
      alert("Export failed. Please check backend is running.");
    } finally {
      setExporting(false);
    }
  };

  const handleBell = async () => {
    if (!showNotifs) await loadNotifications().catch(console.error);
    setShowNotifs(!showNotifs);
  };

  const markRead = async (id: string) => {
    await apiService.markNotificationAsRead(id).catch(console.error);
    setNotifs((items) => items.map((item) => item.id === id ? { ...item, read: true } : item));
  };

  const unread = notifs.filter(n => !n.read).length;
  const SigIcon = signal === "offline" ? WifiOff : signal === "weak" ? Wifi : Activity;

  return (
    <div className="fixed top-3 left-64 right-4 z-[999] flex justify-center" style={{ pointerEvents:"none" }}>
      <header style={{
        pointerEvents:"auto",
        width: "100%", maxWidth: "72rem",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 20px", borderRadius: "16px",
        background: "linear-gradient(135deg, rgba(4,10,22,0.92) 0%, rgba(6,16,36,0.94) 50%, rgba(3,8,18,0.92) 100%)",
        backdropFilter: "blur(20px) saturate(1.4)",
        WebkitBackdropFilter: "blur(20px) saturate(1.4)",
        border: "1px solid rgba(6,182,212,0.3)",
        boxShadow:
          "0 0 0 1px rgba(0,0,0,0.6)," +
          "0 8px 40px rgba(0,0,0,0.9)," +
          "inset 0 1px 0 rgba(255,255,255,0.08)," +
          "inset 0 -1px 0 rgba(0,0,0,0.5)",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position:"absolute", top:0, left:0, right:0, height:1,
          background:"linear-gradient(90deg,transparent,rgba(6,182,212,0.55) 30%,rgba(34,211,238,0.8) 50%,rgba(6,182,212,0.55) 70%,transparent)",
          pointerEvents:"none" }}/>

        <div style={{ position:"absolute", inset:0, borderRadius:"16px",
          backgroundImage:"repeating-linear-gradient(0deg,rgba(6,182,212,0.018) 0px,rgba(6,182,212,0.018) 1px,transparent 1px,transparent 8px),repeating-linear-gradient(90deg,rgba(6,182,212,0.018) 0px,rgba(6,182,212,0.018) 1px,transparent 1px,transparent 40px)",
          pointerEvents:"none" }}/>

        <div style={{ display:"flex", alignItems:"center", gap:8, position:"relative", zIndex:1 }}>
          <div className="nav-pill" style={{ color:"#a5f3fc" }}>
            <Clock style={{ width:13, height:13, color:"#22d3ee" }}/>
            <span style={{ fontVariantNumeric:"tabular-nums", letterSpacing:"0.05em", fontSize:"0.75rem", fontWeight:600 }}>{time}</span>
          </div>

          <div style={{ width:3, height:3, borderRadius:"50%", background:"rgba(34,211,238,0.5)" }}/>

          <div className="nav-pill" style={{ color:"#93c5fd" }}>
            <MapPin style={{ width:13, height:13, color:"#60a5fa" }}/>
            <span style={{ fontWeight:600 }}>Local WiFi Control Center</span>
          </div>

          <div style={{ width:3, height:3, borderRadius:"50%", background:"rgba(34,211,238,0.5)" }}/>

          <div className={`nav-pill nav-${signal}`}>
            <SigIcon style={{ width:13, height:13 }}/>
            <span style={{ fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.1em" }}>{signal.toUpperCase()}</span>
          </div>

          <div style={{ width:3, height:3, borderRadius:"50%", background:"rgba(34,211,238,0.5)" }}/>

          <div className="nav-pill nav-pill-btn"
            onClick={() => setAutoRefresh(!autoRefresh)}
            style={{ color:autoRefresh?"#22d3ee":"#64748b", userSelect:"none" }}>
            <RefreshCw style={{ width:13, height:13, animation:autoRefresh?"spin 1.5s linear infinite":"none", color:autoRefresh?"#22d3ee":"#4a6a8a" }}/>
            <span style={{ fontSize:"0.72rem", letterSpacing:"0.06em", fontWeight:700 }}>AUTO REFRESH</span>
            <span style={{ padding:"1px 7px", borderRadius:"9999px", fontSize:"0.65rem", fontWeight:800, letterSpacing:"0.08em",
              background:autoRefresh?"rgba(34,211,238,0.22)":"rgba(107,114,128,0.18)",
              border:`1px solid ${autoRefresh?"rgba(34,211,238,0.45)":"rgba(107,114,128,0.28)"}`,
              color:autoRefresh?"#22d3ee":"#94a3b8", transition:"all 0.3s" }}>
              {autoRefresh ? "ON" : "OFF"}
            </span>
          </div>
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:12, position:"relative", zIndex:1 }}>
          <button onClick={handleExport} disabled={exporting} className="nav-export"
            style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 18px", borderRadius:"9999px",
              color:"#fff", fontWeight:700, fontSize:"0.78rem", letterSpacing:"0.04em",
              cursor:exporting?"not-allowed":"pointer", opacity:exporting?0.7:1, border:"none" }}>
            <FileDown style={{ width:14, height:14, animation:exporting?"nav-float 0.8s infinite":"none" }}/>
            {exporting ? "Exporting..." : "Export Summary"}
          </button>

          <div style={{ position:"relative" }}>
            <button onClick={handleBell} className="nav-bell"
              style={{ display:"flex", alignItems:"center", justifyContent:"center", width:36, height:36,
                borderRadius:"50%", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.15)",
                color:"#b0cfe8", cursor:"pointer", outline:"none" }}>
              <Bell style={{ width:15, height:15 }}/>
            </button>
            {unread > 0 && (
              <span style={{ position:"absolute", top:-4, right:-4, background:"linear-gradient(135deg,#ef4444,#dc2626)",
                color:"#fff", fontSize:"0.6rem", fontWeight:800, padding:"1px 5px", borderRadius:"9999px",
                border:"1px solid rgba(0,0,0,0.4)", minWidth:16, textAlign:"center" }}>{unread}</span>
            )}
          </div>
        </div>
      </header>

      {showNotifs && (
        <div style={{ position:"absolute", top:"calc(100% + 10px)", right:0, width:320,
          background:"linear-gradient(135deg,rgba(4,10,22,0.99),rgba(6,16,36,0.99))",
          border:"1px solid rgba(6,182,212,0.3)", borderRadius:16,
          boxShadow:"0 20px 60px rgba(0,0,0,0.9)", backdropFilter:"blur(24px)",
          overflow:"hidden", zIndex:100, pointerEvents:"auto" }}>
          <div style={{ padding:"12px 16px", borderBottom:"1px solid rgba(6,182,212,0.18)",
            fontSize:"0.75rem", color:"#67e8f9", fontWeight:800, letterSpacing:"0.1em", textTransform:"uppercase" }}>
            Live Notifications
          </div>
          {notifs.length === 0 && (
            <div style={{ padding:"18px 16px", color:"#4a7a9b", fontSize:"0.75rem", fontWeight:600 }}>
              No alerts or node events yet.
            </div>
          )}
          {notifs.slice(0, 8).map(n => (
            <div key={n.id}
              onClick={() => markRead(n.id)}
              style={{ padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.06)",
                display:"flex", alignItems:"flex-start", gap:10,
                background:n.read?"transparent":"rgba(6,182,212,0.05)", cursor:"pointer", transition:"background 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.background = "rgba(6,182,212,0.1)")}
              onMouseLeave={e => (e.currentTarget.style.background = n.read ? "transparent" : "rgba(6,182,212,0.05)")}>
              {!n.read && <div style={{ width:6, height:6, borderRadius:"50%", background:"#22d3ee", marginTop:5, flexShrink:0 }}/>}
              <div style={{ flex:1 }}>
                <p style={{ fontSize:"0.75rem", color:"#e8f4ff", margin:0, fontWeight:600 }}>{n.message}</p>
                <p style={{ fontSize:"0.65rem", color:"#4a7a9b", margin:"3px 0 0", fontWeight:500 }}>{n.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Navbar;
