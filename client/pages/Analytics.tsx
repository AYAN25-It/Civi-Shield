import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, AlertCircle, CheckCircle, Activity, BarChart2, RefreshCw, Download } from "lucide-react";
import { apiService } from "@/services/api";

// ── INJECT STYLES ─────────────────────────────────────────────
if (typeof document !== "undefined") {
  const id = "analytics-v3-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `
      * { font-family:'Inter',sans-serif; box-sizing:border-box; }

      @keyframes an-fadein { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      @keyframes an-spin   { to{transform:rotate(360deg)} }
      @keyframes ring-out  { 0%{transform:scale(1);opacity:0.7} 100%{transform:scale(2.6);opacity:0} }

      ::-webkit-scrollbar{width:4px}
      ::-webkit-scrollbar-track{background:transparent}
      ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.12);border-radius:4px}

      .an-stat-card {
        transition: transform 0.3s cubic-bezier(0.22,1,0.36,1),
                    box-shadow  0.3s cubic-bezier(0.22,1,0.36,1),
                    border-color 0.3s ease, background 0.3s ease;
        cursor: default; will-change: transform;
      }
      .an-stat-card:hover { transform: translateY(-5px) scale(1.03); }

      .an-chart-card {
        transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
      }
      .an-chart-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 16px 40px rgba(0,0,0,0.6) !important;
        border-color: rgba(255,255,255,0.18) !important;
      }

      .live-dot {
        width:7px; height:7px; border-radius:50%;
        background:#4ade80; position:relative; display:inline-block; flex-shrink:0;
      }
      .live-dot::after {
        content:''; position:absolute; inset:0; border-radius:50%;
        background:#4ade80; animation:ring-out 1.8s ease-out infinite;
      }

      .an-icon-btn {
        display:flex; align-items:center; justify-content:center;
        width:32px; height:32px; border-radius:8px;
        background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1);
        color:#4a7a9b; cursor:pointer; transition:all 0.16s ease;
      }
      .an-icon-btn:hover { background:rgba(255,255,255,0.1); color:#b0cfe8; }
    `;
    document.head.appendChild(s);
  }
}

// ── SHARED CARD STYLE (Dashboard theme) ───────────────────────
const CARD: React.CSSProperties = {
  borderRadius: 14, background: "#0f1c30",
  border: "1px solid rgba(255,255,255,0.12)",
  boxShadow: "0 2px 20px rgba(0,0,0,0.5)",
  padding: "18px 20px", position: "relative", overflow: "hidden",
};

// ── DARK TOOLTIP ──────────────────────────────────────────────
const DarkTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#0f1c30", border:"1px solid rgba(255,255,255,0.16)", borderRadius:10, padding:"10px 14px", boxShadow:"0 8px 24px rgba(0,0,0,0.6)", fontSize:13 }}>
      <p style={{ color:"#7eb8d4", marginBottom:6, fontWeight:700, fontSize:11, letterSpacing:"0.06em", textTransform:"uppercase" }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ margin:"3px 0", color:"#e8f4ff" }}>
          <span style={{ color: p.stroke || p.fill, fontWeight:700 }}>{p.dataKey}</span>{" · "}
          <span style={{ fontWeight:800 }}>{p.value}</span>
        </p>
      ))}
    </div>
  );
};

// ── MAIN ──────────────────────────────────────────────────────
const Analytics = () => {
  const [alertFrequency, setAlertFrequency] = useState<any[]>([]);
  const [sensorTrend,    setSensorTrend]    = useState<any[]>([]);
  const [summary,        setSummary]        = useState({ dailyLeaks:0, weeklyLeaks:0, monthlyLeaks:0 });
  const [isLoading,      setIsLoading]      = useState(true);
  const [time,           setTime]           = useState(new Date());

  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);

  const loadAnalytics = async () => {
    setIsLoading(true);
    try {
      const analytics = await apiService.getAiAnalytics();
      setAlertFrequency(analytics.alertFrequency);
      setSensorTrend(analytics.sensorTrend);
      setSummary(analytics.summary);
    } catch (e) { console.error(e); }
    finally { setIsLoading(false); }
  };

  useEffect(() => {
    loadAnalytics();
    const onUpdate = () => loadAnalytics();
    window.addEventListener("civishield:data-updated", onUpdate);
    const interval = window.setInterval(onUpdate, 10000);
    return () => {
      window.removeEventListener("civishield:data-updated", onUpdate);
      window.clearInterval(interval);
    };
  }, []);

  const statCards = [
    { title:"Daily Leaks",   value:summary.dailyLeaks,   icon:AlertCircle,  color:"#f87171", border:"rgba(248,113,113,0.3)",  bg:"rgba(248,113,113,0.12)"  },
    { title:"Weekly Leaks",  value:summary.weeklyLeaks,  icon:TrendingUp,   color:"#fbbf24", border:"rgba(251,191,36,0.3)",   bg:"rgba(251,191,36,0.12)"   },
    { title:"Monthly Leaks", value:summary.monthlyLeaks, icon:CheckCircle,  color:"#4ade80", border:"rgba(74,222,128,0.3)",   bg:"rgba(74,222,128,0.12)"   },
  ];

  const axisProps = { stroke:"transparent", tick:{ fill:"#4a7a9b", fontSize:12, fontWeight:500 } };
  const gridProps = { stroke:"rgba(255,255,255,0.06)", strokeDasharray:"4 4" };

  return (
    <Layout>
      <div style={{ height:"calc(100vh - 56px)", background:"#080f1e", display:"flex", flexDirection:"column", overflow:"hidden", position:"relative", zIndex:10, paddingTop:16, paddingLeft:16, paddingRight:16, gap:12 }}>

        {/* ── PINNED TOP CARD ── */}
        <div style={{ flexShrink:0, borderRadius:16, background:"#0f1c30", border:"1px solid rgba(255,255,255,0.12)", boxShadow:"0 4px 32px rgba(0,0,0,0.6)", overflow:"hidden" }}>

          {/* rainbow bar */}
          <div style={{ height:2, background:"linear-gradient(90deg,#60a5fa,#22d3ee,#4ade80,#fbbf24,#f87171)" }} />

          {/* title row */}
          <div style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 18px 10px" }}>
            <div style={{ width:38, height:38, borderRadius:10, background:"rgba(96,165,250,0.15)", border:"1px solid rgba(96,165,250,0.35)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <BarChart2 size={19} color="#60a5fa" />
            </div>
            <div>
              <h1 style={{ fontSize:20, fontWeight:800, color:"#ffffff", margin:0, letterSpacing:"-0.02em" }}>Analytics</h1>
              <p style={{ color:"#4a7a9b", fontSize:12, margin:0, fontWeight:500 }}>Advanced analytics and insights</p>
            </div>
            <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ color:"#3a6080", fontSize:11, fontFamily:"monospace" }}>
                {time.toISOString().replace("T"," ").slice(0,19)} UTC
              </span>
              <div style={{ display:"flex", alignItems:"center", gap:7, background:"rgba(74,222,128,0.13)", border:"1px solid rgba(74,222,128,0.35)", borderRadius:20, padding:"4px 12px" }}>
                <span className="live-dot" />
                <span style={{ color:"#4ade80", fontSize:12, fontWeight:700 }}>Live</span>
              </div>
              <button className="an-icon-btn" onClick={loadAnalytics}><RefreshCw size={13}/></button>
              <button className="an-icon-btn"><Download size={13}/></button>
            </div>
          </div>

          {/* STAT CARDS — exact Dashboard pattern */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, padding:"0 14px 14px" }}>
            {statCards.map(c => {
              const Icon = c.icon;
              return (
                <div key={c.title} className="an-stat-card"
                  style={{ borderRadius:12, background:`linear-gradient(180deg,${c.bg},rgba(0,0,0,0.45))`, border:`1px solid ${c.border}`, padding:"13px 15px" }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background = `${c.color}22`;
                    el.style.borderColor = `${c.color}80`;
                    el.style.boxShadow = `0 0 0 1px ${c.color}25,0 8px 20px ${c.color}30,0 20px 40px rgba(0,0,0,.55)`;
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background = `linear-gradient(180deg,${c.bg},rgba(0,0,0,0.45))`;
                    el.style.borderColor = c.border;
                    el.style.boxShadow = "";
                  }}
                >
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div>
                      <div style={{ color:"#6b8faa", fontSize:11, fontWeight:600, marginBottom:4 }}>{c.title}</div>
                      <div style={{ color:"#ffffff", fontSize:28, fontWeight:800, lineHeight:1 }}>{c.value}</div>
                    </div>
                    <div style={{ width:34, height:34, borderRadius:9, background:`${c.color}28`, border:`1px solid ${c.color}50`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <Icon size={17} color={c.color} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── SCROLLABLE CHARTS ── */}
        <div style={{ flex:1, minHeight:0, overflowY:"auto", display:"flex", flexDirection:"column", gap:12, paddingBottom:16 }}>

          {isLoading ? (
            <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12 }}>
              <div style={{ width:28, height:28, borderRadius:"50%", border:"2px solid rgba(96,165,250,0.2)", borderTopColor:"#60a5fa", animation:"an-spin 0.8s linear infinite" }} />
              <span style={{ color:"#4a7a9b", fontSize:13, fontWeight:600 }}>Loading analytics data...</span>
            </div>
          ) : (
            <>
              {/* Alert Frequency */}
              <div className="an-chart-card" style={{ ...CARD, animation:"an-fadein 0.4s ease 0.05s both" }}>
                <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:16 }}>
                  <div>
                    <h2 style={{ color:"#ffffff", fontWeight:700, fontSize:15, margin:0 }}>Alert Frequency</h2>
                    <p style={{ color:"#4a7a9b", fontSize:12, margin:"3px 0 0", fontWeight:500 }}>Stored state-change events by date</p>
                  </div>
                  <span style={{ display:"flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:"rgba(34,211,238,0.13)", color:"#22d3ee", border:"1px solid rgba(34,211,238,0.35)" }}>
                    <span style={{ width:6, height:6, borderRadius:"50%", background:"#22d3ee", display:"inline-block" }}/>Bar Chart
                  </span>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={alertFrequency} barSize={32}>
                    <CartesianGrid {...gridProps} />
                    <XAxis dataKey="date" {...axisProps} />
                    <YAxis {...axisProps} />
                    <Tooltip content={<DarkTooltip />} />
                    <Bar dataKey="count" radius={[8,8,0,0]}>
                      {alertFrequency.map((_,i) => {
                        const colors = ["#22d3ee","#4ade80","#fbbf24","#f87171","#a78bfa","#fb923c"];
                        return <rect key={i} fill={colors[i % colors.length]} />;
                      })}
                      {/* fallback single fill */}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* 2-col row: Leak Score Trend + System Activity */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>

                {/* AI Risk and Health Trend */}
                <div className="an-chart-card" style={{ ...CARD, animation:"an-fadein 0.4s ease 0.12s both" }}>
                  <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:16 }}>
                    <div>
                      <h2 style={{ color:"#ffffff", fontWeight:700, fontSize:15, margin:0 }}>AI Risk & Health Trend</h2>
                      <p style={{ color:"#4a7a9b", fontSize:12, margin:"3px 0 0", fontWeight:500 }}>System Health = 100 - AI Risk</p>
                    </div>
                    <span style={{ display:"flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:"rgba(96,165,250,0.13)", color:"#60a5fa", border:"1px solid rgba(96,165,250,0.35)" }}>
                      <span style={{ width:6, height:6, borderRadius:"50%", background:"#60a5fa", display:"inline-block" }}/>Area
                    </span>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={sensorTrend}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#f87171" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#f87171" stopOpacity={0}    />
                        </linearGradient>
                      </defs>
                      <CartesianGrid {...gridProps} />
                      <XAxis dataKey="time" {...axisProps} />
                      <YAxis {...axisProps} />
                      <Tooltip content={<DarkTooltip />} />
                      <Area type="monotone" dataKey="aiRiskScore" stroke="#f87171" strokeWidth={2.5}
                        fillOpacity={1} fill="url(#colorScore)"
                        dot={{ fill:"#f87171", r:4, strokeWidth:2, stroke:"#0f1c30" }}
                        activeDot={{ r:6, fill:"#f87171", strokeWidth:2, stroke:"#0f1c30" }}
                      />
                      <Area type="monotone" dataKey="systemHealth" stroke="#4ade80" strokeWidth={2.5}
                        fillOpacity={0} fill="transparent"
                        dot={{ fill:"#4ade80", r:4, strokeWidth:2, stroke:"#0f1c30" }}
                        activeDot={{ r:6, fill:"#4ade80", strokeWidth:2, stroke:"#0f1c30" }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Flow Trend */}
                <div className="an-chart-card" style={{ ...CARD, animation:"an-fadein 0.4s ease 0.18s both" }}>
                  <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:16 }}>
                    <div>
                      <h2 style={{ color:"#ffffff", fontWeight:700, fontSize:15, margin:0 }}>Flow Trend</h2>
                      <p style={{ color:"#4a7a9b", fontSize:12, margin:"3px 0 0", fontWeight:500 }}>Live flow history from MongoDB packets</p>
                    </div>
                    <span style={{ display:"flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:"rgba(74,222,128,0.13)", color:"#4ade80", border:"1px solid rgba(74,222,128,0.35)" }}>
                      <span style={{ width:6, height:6, borderRadius:"50%", background:"#4ade80", display:"inline-block" }}/>Line
                    </span>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={sensorTrend}>
                      <CartesianGrid {...gridProps} />
                      <XAxis dataKey="time" {...axisProps} />
                      <YAxis {...axisProps} />
                      <Tooltip content={<DarkTooltip />} />
                      <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:12, color:"#6b8faa", fontWeight:600 }} />
                      <Line type="monotone" dataKey="flowRate" stroke="#22d3ee" strokeWidth={2.5}
                        dot={{ fill:"#22d3ee", r:4, strokeWidth:2, stroke:"#0f1c30" }}
                        activeDot={{ r:6, fill:"#22d3ee", strokeWidth:2, stroke:"#0f1c30" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Analytics;
