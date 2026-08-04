import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Activity, RefreshCw, Shield, AlertTriangle, CheckCircle, Radio } from "lucide-react";
import Layout from "../components/Layout";
import { apiService } from "@/services/api";
import { Alert } from "@/services/types";

if (typeof document !== "undefined") {
  const id = "alerts-v4-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `
      * { font-family:'Inter',sans-serif; box-sizing:border-box; }
      @keyframes al-rowin { from{opacity:0;transform:translateX(-12px)} to{opacity:1;transform:translateX(0)} }
      @keyframes al-fadein { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      @keyframes al-pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }
      @keyframes ring-out { 0%{transform:scale(1);opacity:0.7} 100%{transform:scale(2.6);opacity:0} }
      @keyframes al-spin { to{transform:rotate(360deg)} }

      .al-stat-card {
        transition: transform 0.3s cubic-bezier(0.22,1,0.36,1),
                    box-shadow 0.3s cubic-bezier(0.22,1,0.36,1),
                    border-color 0.3s ease, background 0.3s ease;
      }
      .al-stat-card:hover { transform: translateY(-5px) scale(1.03); }
      .al-row {
        display:grid;
        grid-template-columns: 1.15fr 0.9fr 0.85fr 0.75fr 0.75fr 0.85fr 0.9fr 0.95fr 0.9fr 0.85fr;
        align-items:center;
        border-bottom:1px solid rgba(255,255,255,0.07);
        animation:al-rowin 0.35s cubic-bezier(0.22,1,0.36,1) both;
        min-width:1080px;
      }
      .al-row:hover { background:rgba(255,255,255,0.04); }
      .al-cell { padding:11px 14px; min-width:0; }
      .al-filter-btn {
        padding:7px 14px;
        border-radius:9px;
        border:1px solid rgba(255,255,255,0.1);
        background:rgba(255,255,255,0.05);
        color:#6b8faa;
        font-size:12px;
        font-weight:700;
        cursor:pointer;
        transition:all 0.16s ease;
      }
      .al-filter-btn:hover { background:rgba(255,255,255,0.1); color:#b0cfe8; }
      .al-filter-active { background:rgba(34,211,238,0.14) !important; border-color:rgba(34,211,238,0.45) !important; color:#67e8f9 !important; }
      .al-icon-btn {
        display:flex; align-items:center; justify-content:center;
        width:32px; height:32px; border-radius:8px;
        background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1);
        color:#4a7a9b; cursor:pointer; transition:all 0.16s ease;
      }
      .al-icon-btn:hover { background:rgba(255,255,255,0.1); color:#b0cfe8; }
      .live-dot {
        width:7px; height:7px; border-radius:50%;
        background:#4ade80; position:relative; display:inline-block; flex-shrink:0;
      }
      .live-dot::after {
        content:''; position:absolute; inset:0; border-radius:50%;
        background:#4ade80; animation:ring-out 1.8s ease-out infinite;
      }
      .al-scroll::-webkit-scrollbar{height:6px;width:4px}
      .al-scroll::-webkit-scrollbar-track{background:transparent}
      .al-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.12);border-radius:4px}
    `;
    document.head.appendChild(s);
  }
}

const CARD: React.CSSProperties = {
  borderRadius: 14,
  background: "#0f1c30",
  border: "1px solid rgba(255,255,255,0.12)",
  boxShadow: "0 2px 20px rgba(0,0,0,0.5)",
  position: "relative",
  overflow: "hidden",
};

const TH: React.CSSProperties = {
  padding: "10px 14px",
  textAlign: "left",
  color: "#3a6080",
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
};

const STATE_CFG: Record<string, { color: string; bg: string; border: string }> = {
  SAFE: { color: "#4ade80", bg: "rgba(74,222,128,0.13)", border: "rgba(74,222,128,0.35)" },
  CHECK: { color: "#60a5fa", bg: "rgba(96,165,250,0.13)", border: "rgba(96,165,250,0.35)" },
  WARNING: { color: "#fbbf24", bg: "rgba(251,191,36,0.13)", border: "rgba(251,191,36,0.35)" },
  CRITICAL: { color: "#f87171", bg: "rgba(248,113,113,0.13)", border: "rgba(248,113,113,0.35)" },
};

const STATUS_CFG: Record<string, { color: string; bg: string; border: string }> = {
  Active: { color: "#f87171", bg: "rgba(248,113,113,0.13)", border: "rgba(248,113,113,0.35)" },
  Acknowledged: { color: "#fbbf24", bg: "rgba(251,191,36,0.13)", border: "rgba(251,191,36,0.35)" },
  Resolved: { color: "#4ade80", bg: "rgba(74,222,128,0.13)", border: "rgba(74,222,128,0.35)" },
};

function Badge({ value, tone }: { value: string; tone: { color: string; bg: string; border: string } }) {
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:800, background:tone.bg, color:tone.color, border:`1px solid ${tone.border}` }}>
      <span style={{ width:5, height:5, borderRadius:"50%", background:tone.color, animation:value==="CRITICAL" ? "al-pulse 1.5s infinite" : "none" }} />
      {value}
    </span>
  );
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stateFilter, setStateFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [time, setTime] = useState(new Date());

  const loadAlerts = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getAlerts();
      setAlerts(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setInterval(() => setTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    loadAlerts();
    const onUpdate = () => loadAlerts();
    window.addEventListener("civishield:data-updated", onUpdate);
    const interval = window.setInterval(onUpdate, 1000);
    return () => {
      window.removeEventListener("civishield:data-updated", onUpdate);
      window.clearInterval(interval);
    };
  }, []);

  const filtered = useMemo(() => {
    if (stateFilter === "all") return alerts;
    return alerts.filter((alert) => (alert.systemState || "").toUpperCase() === stateFilter);
  }, [alerts, stateFilter]);

  const counts = {
    total: alerts.length,
    safe: alerts.filter((a) => (a.systemState || "").toUpperCase() === "SAFE").length,
    check: alerts.filter((a) => (a.systemState || "").toUpperCase() === "CHECK").length,
    warning: alerts.filter((a) => (a.systemState || "").toUpperCase() === "WARNING").length,
    critical: alerts.filter((a) => (a.systemState || "").toUpperCase() === "CRITICAL").length,
  };

  const statCards = [
    { title:"All Events", value:counts.total, icon:Shield, color:"#60a5fa", border:"rgba(96,165,250,0.3)", bg:"rgba(96,165,250,0.12)" },
    { title:"Safe", value:counts.safe, icon:CheckCircle, color:"#4ade80", border:"rgba(74,222,128,0.3)", bg:"rgba(74,222,128,0.12)" },
    { title:"Check", value:counts.check, icon:Radio, color:"#60a5fa", border:"rgba(96,165,250,0.3)", bg:"rgba(96,165,250,0.12)" },
    { title:"Warning", value:counts.warning, icon:Activity, color:"#fbbf24", border:"rgba(251,191,36,0.3)", bg:"rgba(251,191,36,0.12)" },
    { title:"Critical", value:counts.critical, icon:AlertTriangle, color:"#f87171", border:"rgba(248,113,113,0.3)", bg:"rgba(248,113,113,0.12)" },
  ];

  return (
    <Layout>
      <div style={{ height:"calc(100vh - 56px)", background:"#080f1e", display:"flex", flexDirection:"column", overflow:"hidden", position:"relative", zIndex:10, paddingTop:16, paddingLeft:16, paddingRight:16, gap:12 }}>
        <div style={{ flexShrink:0, borderRadius:16, background:"#0f1c30", border:"1px solid rgba(255,255,255,0.12)", boxShadow:"0 4px 32px rgba(0,0,0,0.6)", overflow:"hidden" }}>
          <div style={{ height:2, background:"linear-gradient(90deg,#4ade80,#60a5fa,#fbbf24,#f87171)" }} />
          <div style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 18px 10px" }}>
            <div style={{ width:38, height:38, borderRadius:10, background:"rgba(248,113,113,0.15)", border:"1px solid rgba(248,113,113,0.35)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <AlertCircle size={19} color="#f87171" />
            </div>
            <div>
              <h1 style={{ fontSize:20, fontWeight:800, color:"#ffffff", margin:0, letterSpacing:"-0.02em" }}>Alert Monitor</h1>
              <p style={{ color:"#4a7a9b", fontSize:12, margin:0, fontWeight:500 }}>AI decision events and state transitions</p>
            </div>
            <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ color:"#3a6080", fontSize:11, fontFamily:"monospace" }}>
                {time.toISOString().replace("T"," ").slice(0,19)} UTC
              </span>
              <div style={{ display:"flex", alignItems:"center", gap:7, background:"rgba(74,222,128,0.13)", border:"1px solid rgba(74,222,128,0.35)", borderRadius:20, padding:"4px 12px" }}>
                <span className="live-dot" />
                <span style={{ color:"#4ade80", fontSize:12, fontWeight:700 }}>Live</span>
              </div>
              <button className="al-icon-btn" onClick={loadAlerts}><RefreshCw size={13}/></button>
            </div>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:8, padding:"0 14px 14px" }}>
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="al-stat-card"
                  style={{ borderRadius:12, background:`linear-gradient(180deg,${card.bg},rgba(0,0,0,0.45))`, border:`1px solid ${card.border}`, padding:"13px 15px" }}
                  onMouseEnter={(event) => {
                    const el = event.currentTarget as HTMLElement;
                    el.style.background = `${card.color}22`;
                    el.style.borderColor = `${card.color}80`;
                    el.style.boxShadow = `0 0 0 1px ${card.color}25,0 8px 20px ${card.color}30,0 20px 40px rgba(0,0,0,.55)`;
                  }}
                  onMouseLeave={(event) => {
                    const el = event.currentTarget as HTMLElement;
                    el.style.background = `linear-gradient(180deg,${card.bg},rgba(0,0,0,0.45))`;
                    el.style.borderColor = card.border;
                    el.style.boxShadow = "";
                  }}
                >
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div>
                      <div style={{ color:"#6b8faa", fontSize:11, fontWeight:600, marginBottom:4 }}>{card.title}</div>
                      <div style={{ color:"#ffffff", fontSize:28, fontWeight:800, lineHeight:1 }}>{card.value}</div>
                    </div>
                    <div style={{ width:34, height:34, borderRadius:9, background:`${card.color}28`, border:`1px solid ${card.color}50`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <Icon size={17} color={card.color}/>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ flexShrink:0, ...CARD, padding:"14px 18px", animation:"al-fadein 0.4s ease 0.1s both" }}>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
            {["all", "SAFE", "CHECK", "WARNING", "CRITICAL"].map((state) => (
              <button key={state} className={`al-filter-btn${stateFilter===state ? " al-filter-active" : ""}`} onClick={() => setStateFilter(state)}>
                {state === "all" ? "All States" : state}
              </button>
            ))}
            <div style={{ marginLeft:"auto", color:"#3a6080", fontSize:11, fontWeight:700 }}>
              Showing {filtered.length} of {alerts.length} events
            </div>
          </div>
        </div>

        <div style={{ flex:1, minHeight:0, display:"flex", flexDirection:"column", ...CARD, padding:0, animation:"al-fadein 0.4s ease 0.18s both" }}>
          <div className="al-scroll" style={{ flex:1, minHeight:0, overflow:"auto" }}>
            <div className="al-row" style={{ position:"sticky", top:0, zIndex:2, background:"#101d31", animation:"none", borderBottom:"1px solid rgba(255,255,255,0.1)" }}>
              {["Time","Node ID","Flow Rate","Piezo","Sound","Vibration","AI Risk Score","Prediction","System State","Status"].map((heading) => (
                <div key={heading} style={TH}>{heading}</div>
              ))}
            </div>

            {isLoading ? (
              <div style={{ padding:"60px 0", textAlign:"center", display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
                <div style={{ width:24, height:24, borderRadius:"50%", border:"2px solid rgba(248,113,113,0.2)", borderTopColor:"#f87171", animation:"al-spin 0.8s linear infinite" }} />
                <span style={{ color:"#4a7a9b", fontSize:12, fontWeight:600 }}>Loading alert history...</span>
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ padding:"60px 0", textAlign:"center", color:"#3a6080", fontSize:13, fontWeight:600 }}>
                No alert events match the selected state
              </div>
            ) : (
              filtered.map((alert, index) => {
                const state = (alert.systemState || "SAFE").toUpperCase();
                const stateTone = STATE_CFG[state] ?? STATE_CFG.SAFE;
                const statusTone = STATUS_CFG[alert.status] ?? STATUS_CFG.Active;
                return (
                  <div key={alert.id} className="al-row" style={{ animationDelay:`${index * 30 + 80}ms` }}>
                    <div className="al-cell" style={{ color:"#4a7a9b", fontSize:12, fontWeight:600 }}>{alert.timestamp}</div>
                    <div className="al-cell" style={{ color:"#7c9eff", fontSize:12, fontWeight:800, fontFamily:"monospace" }}>{alert.nodeId}</div>
                    <div className="al-cell" style={{ color:"#b0cfe8", fontSize:12, fontWeight:700 }}>{(alert.flowRate ?? 0).toFixed(2)} L/min</div>
                    <div className="al-cell" style={{ color:"#b0cfe8", fontSize:12, fontWeight:700 }}>{Math.round(alert.piezo ?? 0)}</div>
                    <div className="al-cell" style={{ color:alert.sound ? "#fbbf24" : "#4ade80", fontSize:12, fontWeight:800 }}>{alert.sound ? "HIGH" : "LOW"}</div>
                    <div className="al-cell" style={{ color:"#b0cfe8", fontSize:12, fontWeight:700 }}>{(alert.vibration ?? 0).toFixed(2)}</div>
                    <div className="al-cell" style={{ color:"#f87171", fontSize:12, fontWeight:800 }}>{(alert.riskScore ?? 0).toFixed(1)}</div>
                    <div className="al-cell" style={{ color:"#e8f4ff", fontSize:12, fontWeight:800 }}>{alert.prediction || "NO_LEAK"}</div>
                    <div className="al-cell"><Badge value={state} tone={stateTone} /></div>
                    <div className="al-cell"><Badge value={alert.status} tone={statusTone} /></div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
