import { useEffect, useState, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, Sector } from "recharts";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import LoadingScreen from "@/components/LoadingScreen";
import { AlertCircle, Radio, Droplet, Activity, TrendingUp } from "lucide-react";
import { apiService } from "../services/api";
import { Alert, LiveSensorData } from "../services/types";

function useScrollReveal<T extends HTMLElement>(root: React.RefObject<HTMLElement>, options: IntersectionObserverInit = {}) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current; if (!el || !root.current) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("scroll-visible"); obs.unobserve(el); } },
      { root: root.current, threshold: 0.1, rootMargin: "0px 0px -30px 0px", ...options });
    obs.observe(el); return () => obs.disconnect();
  }, [root]); return ref;
}

interface RevealProps { children: React.ReactNode; className?: string; delay?: number; direction?: "up"|"left"|"right"; scrollRoot: React.RefObject<HTMLElement>; }
const Reveal: React.FC<RevealProps> = ({ children, className="", delay=0, direction="up", scrollRoot }) => {
  const ref = useScrollReveal<HTMLDivElement>(scrollRoot);
  const t = { up:"translateY(24px)", left:"translateX(-24px)", right:"translateX(24px)" };
  return <div ref={ref} className={className} data-reveal="true" style={{ opacity:0, transform:t[direction], transition:`opacity 0.55s cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform 0.55s cubic-bezier(0.22,1,0.36,1) ${delay}ms` }}>{children}</div>;
};

if (typeof document !== "undefined") {
  const id = "civi-db-v4";
  if (!document.getElementById(id)) {
    const s = document.createElement("style"); s.id = id;
    s.textContent = `
      * { font-family:'Inter',sans-serif; box-sizing:border-box; }
      [data-reveal="true"].scroll-visible { opacity:1 !important; transform:none !important; }
      @keyframes tableRowReveal { to { opacity:1; transform:translateX(0); } }
      @keyframes cardFadeIn { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      @keyframes ring-out { 0%{transform:scale(1);opacity:0.7} 100%{transform:scale(2.6);opacity:0} }

      .dashboard-frame {
        max-width: 1320px;
        width: 100%;
        margin: 0 auto;
      }
      .dashboard-header {
        border-radius: 14px;
        background: linear-gradient(180deg, rgba(15,28,48,0.98), rgba(10,20,38,0.98));
        border: 1px solid rgba(255,255,255,0.12);
        box-shadow: 0 16px 44px rgba(0,0,0,0.5);
        padding-bottom: 16px;
        overflow: hidden;
      }
      .dashboard-title-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px 18px 12px;
      }
      .stat-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        padding: 0 16px 2px;
        align-items: stretch;
      }
      .stat-card {
        flex: 1 1 172px;
        position: relative;
        min-width: 158px;
        min-height: 96px;
        border-radius: 10px;
        overflow: hidden;
        transition:
          transform 0.22s cubic-bezier(0.22,1,0.36,1),
          box-shadow 0.22s cubic-bezier(0.22,1,0.36,1),
          border-color 0.22s ease,
          background 0.22s ease;
        cursor: default;
        isolation: isolate;
      }
      .stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 28px rgba(0,0,0,0.42), 0 0 0 1px rgba(255,255,255,0.08);
      }
      .stat-card::after {
        content: "";
        position: absolute;
        right: -24px;
        bottom: -36px;
        width: 86px;
        height: 86px;
        border-radius: 999px;
        background: var(--stat-color);
        opacity: 0.08;
        pointer-events: none;
        z-index: -1;
      }
      .stat-card__content {
        min-width: 0;
        padding-right: 42px;
      }
      .stat-card__label {
        color: #7ea1bd;
        font-size: 11px;
        font-weight: 750;
        line-height: 1.25;
        margin-bottom: 9px;
      }
      .stat-card__value {
        color: #ffffff;
        font-weight: 850;
        line-height: 1.05;
        letter-spacing: 0;
        max-width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .stat-card__icon {
        position: absolute;
        right: 12px;
        top: 14px;
        width: 30px;
        height: 30px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      @media (max-width: 900px) {
        .stat-card { flex-basis: 145px; min-width: 145px; }
        .dashboard-title-row { align-items: flex-start; }
      }

      .db-card { transition:transform 0.2s,box-shadow 0.2s,border-color 0.2s; }
      .db-card:hover { transform:translateY(-2px); box-shadow:0 16px 40px rgba(0,0,0,0.6) !important; border-color:rgba(255,255,255,0.18) !important; }
      .db-scroll::-webkit-scrollbar{width:4px} .db-scroll::-webkit-scrollbar-track{background:transparent} .db-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.12);border-radius:4px}
      .live-dot{width:7px;height:7px;border-radius:50%;background:#4ade80;position:relative;display:inline-block;flex-shrink:0;}
      .live-dot::after{content:'';position:absolute;inset:0;border-radius:50%;background:#4ade80;animation:ring-out 1.8s ease-out infinite;}
      .alert-row:hover{background:rgba(255,255,255,0.04) !important;}
    `;
    document.head.appendChild(s);
  }
}

interface Stats {
  totalNodes:number;
  activeNodes:number;
  gasLeakAlerts:number;
  waterLeakAlerts:number;
  systemHealth:number;
  aiRiskScore:number;
  currentState:string;
  lastAlert: Alert | null;
  todayAlerts:number;
  criticalAlerts:number;
  nodeId:string;
  wifiStatus:string;
  nodeStatus:string;
}
interface ZoneStatus { zone:string; nodeCount:number; }

const LIVE_PACKET_STALE_AFTER_MS = Number(import.meta.env.VITE_LIVE_PACKET_STALE_AFTER_MS ?? 15000);

function isFreshLivePacket(reading: LiveSensorData | null) {
  if (!reading) return false;
  if (!reading.timestamp) return true;

  const packetTime = new Date(reading.timestamp).getTime();
  if (Number.isNaN(packetTime)) return false;

  return Date.now() - packetTime <= LIVE_PACKET_STALE_AFTER_MS;
}

const DarkTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#0f1c30", border:"1px solid rgba(255,255,255,0.16)", borderRadius:10, padding:"10px 14px", boxShadow:"0 8px 24px rgba(0,0,0,0.6)", fontSize:13 }}>
      <p style={{ color:"#7eb8d4", marginBottom:6, fontWeight:700, fontSize:11, letterSpacing:"0.06em", textTransform:"uppercase" }}>{label}</p>
      {payload.map((p:any,i:number) => (
        <p key={i} style={{ margin:"3px 0", color:"#e8f4ff" }}>
          <span style={{ color:p.stroke, fontWeight:700 }}>{p.dataKey}</span>{" · "}<span style={{ fontWeight:800 }}>{p.value}</span>
        </p>
      ))}
    </div>
  );
};

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    totalNodes:0,
    activeNodes:0,
    gasLeakAlerts:0,
    waterLeakAlerts:0,
    systemHealth:0,
    aiRiskScore:0,
    currentState:"SAFE",
    lastAlert:null,
    todayAlerts:0,
    criticalAlerts:0,
    nodeId:"",
    wifiStatus:"Waiting",
    nodeStatus:"Offline",
  });
  const [zoneStatus, setZoneStatus] = useState<ZoneStatus[]>([]);
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [waterHistory, setWaterHistory] = useState<Array<{ time:string; timestamp:string; flowRate:number; aiRiskScore:number; systemHealth:number; state:string }>>([]);
  const [hasGasNodes, setHasGasNodes] = useState(false);
  const [liveSensor, setLiveSensor] = useState<LiveSensorData | null>(null);
  const [liveSensorChecked, setLiveSensorChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number|null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el = scrollRef.current; if (!el) return;
    const fn = () => setScrolled(el.scrollTop > 8);
    el.addEventListener("scroll", fn, { passive:true });
    return () => el.removeEventListener("scroll", fn);
  }, [loading]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [s,z,a,t,g] = await Promise.all([
          apiService.getDashboardStats(),
          apiService.getZoneStatus(),
          apiService.getAlerts(),
          apiService.getWaterChartData(),
          apiService.hasGasNodes(),
        ]);
        setStats(s); setZoneStatus(z); setRecentAlerts(a.slice(0,5)); setWaterHistory(t); setHasGasNodes(g);
      } catch(e){ console.error(e); } finally { setTimeout(()=>setLoading(false),600); }
    };
    loadDashboard();
    const onUpdate = () => loadDashboard();
    window.addEventListener("civishield:data-updated", onUpdate);
    const interval = window.setInterval(onUpdate, 1000);
    return () => {
      window.removeEventListener("civishield:data-updated", onUpdate);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadLiveSensor = async () => {
      try {
        const reading = await apiService.getLiveSensorData();
        if (mounted) {
          setLiveSensor(reading);
          setLiveSensorChecked(true);
        }
      } catch(e) {
        console.error(e);
        if (mounted) {
          setLiveSensor(null);
          setLiveSensorChecked(true);
        }
      }
    };
    loadLiveSensor();
    const interval = window.setInterval(loadLiveSensor, 1000);
    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  if (loading) return <LoadingScreen />;

  const COLORS = ["#22d3ee","#4ade80","#fbbf24","#f87171"];
  const zoneChart = zoneStatus.map((z,i)=>({ name:z.zone, value:z.nodeCount, fill:COLORS[i%COLORS.length] }));

  const displayedRisk = liveSensor?.riskScore ?? 0;
  const displayedHealth = liveSensor?.systemHealth ?? stats.systemHealth;
  const displayedState = liveSensor?.systemState || stats.currentState;
  const hasFreshLivePacket = isFreshLivePacket(liveSensor);
  const displayedNodeStatus = liveSensorChecked ? (hasFreshLivePacket ? "Online" : "Offline") : stats.nodeStatus;
  const displayedWifiStatus = liveSensorChecked ? (hasFreshLivePacket ? "Connected" : "Offline") : stats.wifiStatus;
  const overviewCards = [
    { title:"Node Status",       value:displayedNodeStatus,                      icon:Radio,      color:"#60a5fa", border:"rgba(96,165,250,0.3)",  bg:"rgba(96,165,250,0.12)"  },
    { title:"WiFi Status",       value:displayedWifiStatus,                      icon:Activity,   color:"#4ade80", border:"rgba(74,222,128,0.3)",  bg:"rgba(74,222,128,0.12)"  },
    { title:"AI Risk Score",     value:`${displayedRisk.toFixed(1)}`,            icon:AlertCircle,color:"#fbbf24", border:"rgba(251,191,36,0.3)",  bg:"rgba(251,191,36,0.12)"  },
    { title:"System Health",     value:`${Math.round(displayedHealth)}%`,        icon:TrendingUp, color:"#34d399", border:"rgba(52,211,153,0.3)",  bg:"rgba(52,211,153,0.12)"  },
    { title:"Current State",     value:displayedState,                           icon:Droplet,    color:"#22d3ee", border:"rgba(34,211,238,0.3)",  bg:"rgba(34,211,238,0.12)"  },
    { title:"Last Alert",        value:stats.lastAlert?.systemState || "None",   icon:AlertCircle,color:"#f87171", border:"rgba(248,113,113,0.3)", bg:"rgba(248,113,113,0.12)" },
    { title:"Today's Alerts",    value:stats.todayAlerts,                        icon:Activity,   color:"#a78bfa", border:"rgba(167,139,250,0.3)", bg:"rgba(167,139,250,0.12)" },
    { title:"Critical Alerts",   value:stats.criticalAlerts,                     icon:AlertCircle,color:"#fb7185", border:"rgba(251,113,133,0.3)", bg:"rgba(251,113,133,0.12)" },
    { title:"Node ID",           value:liveSensor?.nodeId || stats.nodeId || "-", icon:Radio,      color:"#7c9eff", border:"rgba(124,158,255,0.3)", bg:"rgba(124,158,255,0.12)" },
  ];

  const getZoneStatus = (n:number) => {
    if (n<=2) return { label:"Critical", color:"#f87171", bg:"rgba(248,113,113,0.15)", border:"rgba(248,113,113,0.35)" };
    if (n<=3) return { label:"Warning",  color:"#fbbf24", bg:"rgba(251,191,36,0.15)",  border:"rgba(251,191,36,0.35)"  };
    return          { label:"Normal",   color:"#4ade80", bg:"rgba(74,222,128,0.15)",  border:"rgba(74,222,128,0.35)"  };
  };

  const renderPieLabel = (props:any) => {
    const { cx,cy,midAngle,outerRadius,percent,name } = props;
    const R=Math.PI/180, r=outerRadius+22;
    const x=cx+r*Math.cos(-midAngle*R), y=cy+r*Math.sin(-midAngle*R);
    return <text x={x} y={y} fill="#6b8faa" textAnchor={x>cx?"start":"end"} dominantBaseline="central" fontSize={12} fontWeight="600">{name} {(percent*100).toFixed(0)}%</text>;
  };

  const renderActiveShape = (props:any) => <Sector {...props} outerRadius={props.outerRadius+8} style={{ filter:"drop-shadow(0 0 10px rgba(255,255,255,0.3))" }}/>;

  const CARD: React.CSSProperties = { borderRadius:14, background:"#0f1c30", border:"1px solid rgba(255,255,255,0.12)", boxShadow:"0 2px 20px rgba(0,0,0,0.5)", padding:"18px 20px", position:"relative", overflow:"hidden" };

  const stateTone = (() => {
    const state = (liveSensor?.systemState || "").toUpperCase();
    if (state.includes("CRITICAL") || state.includes("LEAK") || state.includes("DANGER")) return { color:"#f87171", bg:"rgba(248,113,113,0.12)", border:"rgba(248,113,113,0.35)" };
    if (state.includes("WARNING") || state.includes("WARN")) return { color:"#fbbf24", bg:"rgba(251,191,36,0.12)", border:"rgba(251,191,36,0.35)" };
    if (state.includes("SAFE") || state.includes("NORMAL")) return { color:"#4ade80", bg:"rgba(74,222,128,0.12)", border:"rgba(74,222,128,0.35)" };
    return { color:"#60a5fa", bg:"rgba(96,165,250,0.12)", border:"rgba(96,165,250,0.35)" };
  })();

  const liveSensorValues = [
    { label:"Flow Rate", value:liveSensor ? `${liveSensor.flowRate.toFixed(2)} L/min` : "--", tone:null },
    { label:"Piezo", value:liveSensor ? Math.round(liveSensor.piezo).toString() : "--", tone:null },
    { label:"Sound", value:liveSensor ? (liveSensor.sound ? "HIGH" : "LOW") : "--", tone:null },
    { label:"Vibration", value:liveSensor ? liveSensor.vibration.toFixed(2) : "--", tone:null },
    { label:"AI Risk", value:liveSensor ? liveSensor.riskScore.toFixed(1) : "--", tone:null },
    { label:"Health", value:liveSensor ? `${Math.round(liveSensor.systemHealth)}%` : "--", tone:null },
    { label:"Prediction", value:liveSensor?.prediction || "--", tone:null },
    { label:"Confidence", value:liveSensor?.confidence !== undefined ? `${Math.round(liveSensor.confidence * 100)}%` : "--", tone:null },
    { label:"State", value:liveSensor?.systemState || "WAITING", tone:stateTone },
  ];

  const getOverviewValueSize = (value: string | number) => {
    const length = String(value).length;
    if (length > 13) return 16;
    if (length > 9) return 18;
    if (length > 7) return 21;
    return 25;
  };

  return (
    <Layout>
      <div style={{ height:"calc(100vh - 56px)", background:"#080f1e" }} className="dashboard-frame flex flex-col overflow-hidden relative z-10 pt-8 px-4 gap-3">

        {/* ── PINNED HEADER ── */}
        <div className="dashboard-header flex-shrink-0">
          <div style={{ height:2, background:"linear-gradient(90deg,#60a5fa,#22d3ee,#4ade80,#fbbf24,#f87171)" }}/>

          {/* TITLE COLLAPSE */}
          <div style={{ display:"grid", gridTemplateRows:scrolled?"0fr":"1fr", opacity:scrolled?0:1, transition:"grid-template-rows 0.35s cubic-bezier(0.22,1,0.36,1), opacity 0.2s ease" }}>
            <div style={{ overflow:"hidden", minHeight:0 }}>
              <div className="dashboard-title-row">
                <img src="/logo.png" style={{ width:38, height:38 }} alt="logo"/>
                <div style={{ minWidth:0 }}>
                  <h1 style={{ fontSize:21, fontWeight:800, color:"#ffffff", margin:0, letterSpacing:"-0.02em" }}>CIVI-SHIELD Dashboard</h1>
                  <p style={{ color:"#4a7a9b", fontSize:12, margin:0, fontWeight:500 }}>Smart City Pipeline Monitoring Command Center</p>
                </div>
                <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:7, background:"rgba(74,222,128,0.13)", border:"1px solid rgba(74,222,128,0.35)", borderRadius:20, padding:"4px 12px" }}>
                  <span className="live-dot"/>
                  <span style={{ color:"#4ade80", fontSize:12, fontWeight:700 }}>Live</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── STAT CARDS with popout ── */}
          {/* ── STAT CARDS (same depth style as Nodes.tsx) ── */}
<div className="stat-grid">

  {overviewCards.map((c) => {

    const Icon = c.icon;

    return (

      <div
        key={c.title}
        className="stat-card"
        style={{
          "--stat-color": c.color,
          borderRadius: 12,

          /* dark depth gradient */
          background:
            `linear-gradient(180deg, ${c.bg}, rgba(0,0,0,0.45))`,

          border: `1px solid ${c.border}`,

          padding: "13px 15px",
        } as React.CSSProperties}
        title={`${c.title}: ${c.value}`}

        onMouseEnter={(e) => {

          const el = e.currentTarget as HTMLElement;

          el.style.background = `${c.color}22`;

          el.style.borderColor = `${c.color}80`;

          el.style.boxShadow =
            `0 0 0 1px ${c.color}25,
             0 8px 20px ${c.color}30,
             0 20px 40px rgba(0,0,0,.55)`;

        }}

        onMouseLeave={(e) => {

          const el = e.currentTarget as HTMLElement;

          el.style.background =
            `linear-gradient(180deg, ${c.bg}, rgba(0,0,0,0.45))`;

          el.style.borderColor = c.border;

          el.style.boxShadow = "";

        }}

      >

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          minWidth: 0
        }}>

          <div style={{ minWidth: 0, flex: 1 }}>

            <div style={{
              color: "#6b8faa",
              fontSize: 11,
              fontWeight: 600
            }}>
              {c.title}
            </div>

            <div style={{
              color: "#ffffff",
              fontSize: getOverviewValueSize(c.value),
              fontWeight: 800,
              lineHeight: 1.05,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}>
              {c.value}
            </div>

          </div>


          <div style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            background: `${c.color}28`,
            border: `1px solid ${c.color}50`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0
          }}>

            <Icon size={17} color={c.color} />

          </div>

        </div>

      </div>

    );

  })}

</div>
        </div>

        {/* ── SCROLLABLE CONTENT ── */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto min-h-0 pb-4 space-y-3 db-scroll">

          {/* LIVE SENSOR CARD */}
          <Reveal delay={0} direction="up" scrollRoot={scrollRef}>
            <div className="db-card" style={CARD}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                <div style={{ width:32, height:32, borderRadius:8, background:"rgba(34,211,238,0.14)", border:"1px solid rgba(34,211,238,0.35)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <Radio size={15} color="#22d3ee"/>
                </div>
                <div>
                  <h2 style={{ color:"#ffffff", fontWeight:700, fontSize:15, margin:0 }}>Live Sensor Card</h2>
                  <p style={{ color:"#4a7a9b", fontSize:12, margin:0, fontWeight:500 }}>{liveSensor?.nodeId || "NODE-001"}</p>
                </div>
                <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:6, color:"#4ade80", fontSize:12, fontWeight:700 }}>
                  <span className="live-dot"/>
                  <span>1s</span>
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(135px,1fr))", borderTop:"1px solid rgba(255,255,255,0.08)" }}>
                {liveSensorValues.map((item) => (
                  <div key={item.label} style={{ padding:"12px 14px 4px 0", minWidth:0 }}>
                    <p style={{ color:"#6b8faa", fontSize:11, fontWeight:700, margin:"0 0 5px", textTransform:"uppercase" }}>{item.label}</p>
                    <p style={{ color:item.tone?.color || "#ffffff", fontSize:20, fontWeight:800, margin:0, overflowWrap:"anywhere" }}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* CHARTS */}
          <div className="grid lg:grid-cols-3 gap-3">
            <Reveal className="lg:col-span-2" delay={0} direction="left" scrollRoot={scrollRef}>
              <div className="db-card" style={CARD}>
                <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:16 }}>
                  <div>
                    <h2 style={{ color:"#ffffff", fontWeight:700, fontSize:15, margin:0 }}>Water Chart</h2>
                    <p style={{ color:"#4a7a9b", fontSize:12, margin:"3px 0 0", fontWeight:500 }}>Flow rate, AI risk, state, and timestamp</p>
                  </div>
                  <div style={{ display:"flex", gap:6 }}>
                    {[{k:"Flow",c:"#22d3ee"},{k:"AI Risk",c:"#f87171"}, ...(hasGasNodes ? [{k:"Gas",c:"#fbbf24"}] : [])].map(({k,c})=>(
                      <span key={k} style={{ display:"flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:`${c}18`, color:c, border:`1px solid ${c}45` }}>
                        <span style={{ width:6, height:6, borderRadius:"50%", background:c, display:"inline-block" }}/>{k}
                      </span>
                    ))}
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={waterHistory}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4"/>
                    <XAxis dataKey="time" stroke="transparent" tick={{ fill:"#4a7a9b", fontSize:12, fontWeight:500 }}/>
                    <YAxis stroke="transparent" tick={{ fill:"#4a7a9b", fontSize:12, fontWeight:500 }}/>
                    <Tooltip content={<DarkTooltip/>}/>
                    <Line dataKey="flowRate" name="Flow Rate" stroke="#22d3ee" strokeWidth={2.5} dot={{ fill:"#22d3ee", r:4, strokeWidth:2, stroke:"#0f1c30" }} activeDot={{ r:6, fill:"#22d3ee", strokeWidth:2, stroke:"#0f1c30" }}/>
                    <Line dataKey="aiRiskScore" name="AI Risk Score" stroke="#f87171" strokeWidth={2.5} dot={{ fill:"#f87171", r:4, strokeWidth:2, stroke:"#0f1c30" }} activeDot={{ r:6, fill:"#f87171", strokeWidth:2, stroke:"#0f1c30" }}/>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Reveal>

            <Reveal delay={100} direction="right" scrollRoot={scrollRef}>
              <div className="db-card" style={CARD}>
                <h2 style={{ color:"#ffffff", fontWeight:700, fontSize:15, margin:"0 0 3px" }}>Zone Distribution</h2>
                <p style={{ color:"#4a7a9b", fontSize:12, margin:"0 0 8px", fontWeight:500 }}>Node count by zone</p>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={zoneChart} dataKey="value" outerRadius={85} innerRadius={38} label={renderPieLabel}
                      activeIndex={activeIndex??undefined} activeShape={renderActiveShape}
                      onMouseEnter={(_,i)=>setActiveIndex(i)} onMouseLeave={()=>setActiveIndex(null)}
                      strokeWidth={2} stroke="#0f1c30">
                      {zoneChart.map((e,i)=><Cell key={i} fill={e.fill}/>)}
                    </Pie>
                    <Tooltip content={<DarkTooltip/>}/>
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:12, color:"#6b8faa", fontWeight:600 }}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Reveal>
          </div>

          {/* ZONE CARDS */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
            {zoneStatus.map((zone,i)=>{
              const st=getZoneStatus(zone.nodeCount);
              return (
                <Reveal key={zone.zone} delay={i*80} direction="up" scrollRoot={scrollRef}>
                  <div className="db-card" style={{ ...CARD, padding:"16px 18px", border:`1px solid ${st.border}` }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                      <p style={{ color:"#b0cfe8", fontSize:13, fontWeight:700, margin:0 }}>{zone.zone}</p>
                      <span style={{ padding:"2px 9px", borderRadius:20, fontSize:11, fontWeight:700, background:st.bg, color:st.color, border:`1px solid ${st.border}` }}>{st.label}</span>
                    </div>
                    <p style={{ color:"#ffffff", fontWeight:800, fontSize:30, margin:"0 0 10px", letterSpacing:"-0.02em" }}>
                      {zone.nodeCount}<span style={{ color:"#3a6080", fontSize:13, fontWeight:600, marginLeft:5 }}>nodes</span>
                    </p>
                    <div style={{ height:3, borderRadius:4, background:"rgba(255,255,255,0.08)" }}>
                      <div style={{ height:"100%", borderRadius:4, width:`${Math.min((zone.nodeCount/10)*100,100)}%`, background:st.color, transition:"width 1s ease" }}/>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* RECENT ALERTS */}
          <Reveal delay={0} direction="up" scrollRoot={scrollRef}>
            <div className="db-card" style={CARD}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
                <div style={{ width:32, height:32, borderRadius:8, background:"rgba(248,113,113,0.15)", border:"1px solid rgba(248,113,113,0.35)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <AlertCircle size={15} color="#f87171"/>
                </div>
                <div>
                  <h2 style={{ color:"#ffffff", fontWeight:700, fontSize:15, margin:0 }}>Recent Alerts</h2>
                  <p style={{ color:"#4a7a9b", fontSize:12, margin:0, fontWeight:500 }}>{recentAlerts.length} active alerts</p>
                </div>
              </div>
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead>
                    <tr style={{ borderBottom:"1px solid rgba(255,255,255,0.1)" }}>
                      {["ID","Node","Zone","Type","Severity","Status","Time"].map(h=>(
                        <th key={h} style={{ textAlign:"left", padding:"8px 12px", color:"#3a6080", fontSize:10, fontWeight:800, letterSpacing:"0.1em", textTransform:"uppercase" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentAlerts.map((alert,i)=>(
                      <tr key={alert.id} className="alert-row" style={{ borderBottom:"1px solid rgba(255,255,255,0.06)", opacity:0, transform:"translateX(-12px)", animation:`tableRowReveal 0.4s cubic-bezier(0.22,1,0.36,1) ${i*55+150}ms forwards` }}>
                        <td style={{ padding:"10px 12px", color:"#7c9eff", fontSize:13, fontWeight:800 }}>{alert.id}</td>
                        <td style={{ padding:"10px 12px", color:"#b0cfe8", fontSize:13, fontWeight:600 }}>{alert.nodeId}</td>
                        <td style={{ padding:"10px 12px", color:"#b0cfe8", fontSize:13, fontWeight:600 }}>{alert.zone}</td>
                        <td style={{ padding:"10px 12px", color:"#b0cfe8", fontSize:13, fontWeight:600 }}>{alert.type}</td>
                        <td style={{ padding:"10px 12px" }}><StatusBadge status={alert.severity}/></td>
                        <td style={{ padding:"10px 12px" }}><StatusBadge status={alert.status}/></td>
                        <td style={{ padding:"10px 12px", color:"#4a7a9b", fontSize:12, fontWeight:500 }}>{alert.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>

        </div>
      </div>
    </Layout>
  );
};
export default Dashboard;
