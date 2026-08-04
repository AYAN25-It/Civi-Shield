import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import {
  Layers, Activity, AlertTriangle, WifiOff, Wind, Droplet,
  Search, MoreVertical, Eye, Power, BarChart3, RefreshCw,
} from "lucide-react";
import { apiService } from "@/services/api";
import { Node } from "@/services/types";

// ── INJECT STYLES ─────────────────────────────────────────────
if (typeof document !== "undefined") {
  const id = "nodes-v4-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `
      * { font-family:'Inter',sans-serif; box-sizing:border-box; }

      @keyframes nd-fadein { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      @keyframes nd-rowin  { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }
      @keyframes ring-out  { 0%{transform:scale(1);opacity:0.7} 100%{transform:scale(2.6);opacity:0} }

      ::-webkit-scrollbar{width:4px}
      ::-webkit-scrollbar-track{background:transparent}
      ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.12);border-radius:4px}

      .nd-stat-card {
        transition: transform 0.3s cubic-bezier(0.22,1,0.36,1),
                    box-shadow 0.3s cubic-bezier(0.22,1,0.36,1),
                    border-color 0.3s ease, background 0.3s ease;
        cursor: default; will-change: transform;
      }
      .nd-stat-card:hover { transform: translateY(-5px) scale(1.03); }

      .nd-row {
        border-bottom: 1px solid rgba(255,255,255,0.06);
        transition: background 0.14s ease;
        animation: nd-rowin 0.35s cubic-bezier(0.22,1,0.36,1) both;
      }
      .nd-row:hover { background: rgba(255,255,255,0.04) !important; }
      

      .nd-filter-btn {
        padding: 5px 13px; border-radius: 9px;
        border: 1px solid rgba(255,255,255,0.1);
        color: #6b8faa; background: #0b1628;
        font-size: 11px; font-weight: 600;
        cursor: pointer; transition: all 0.16s ease;
        font-family: 'Inter', sans-serif;
        white-space: nowrap;
      }
      .nd-filter-btn:hover { background: rgba(255,255,255,0.06); color: #b0cfe8; }
      .nd-filter-active {
        border-color: rgba(59,130,246,0.5) !important;
        color: #93c5fd !important;
        background: rgba(59,130,246,0.15) !important;
      }

      .nd-action-btn {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 5px 11px; border-radius: 7px;
        font-size: 11px; font-weight: 700;
        font-family: 'Inter', sans-serif;
        cursor: pointer; border: 1px solid;
        transition: all 0.15s ease; white-space: nowrap;
      }
      .nd-action-view    { background:rgba(96,165,250,0.1);  border-color:rgba(96,165,250,0.3);  color:#93c5fd; }
      .nd-action-view:hover { background:rgba(96,165,250,0.22); border-color:rgba(96,165,250,0.5); }
      .nd-action-power   { background:rgba(74,222,128,0.1);  border-color:rgba(74,222,128,0.3);  color:#86efac; }
      .nd-action-power:hover { background:rgba(74,222,128,0.22); border-color:rgba(74,222,128,0.5); }
      .nd-action-chart   { background:rgba(251,191,36,0.1);  border-color:rgba(251,191,36,0.3);  color:#fde68a; }
      .nd-action-chart:hover { background:rgba(251,191,36,0.22); border-color:rgba(251,191,36,0.5); }

      .nd-icon-btn {
        display:flex; align-items:center; justify-content:center;
        width:32px; height:32px; border-radius:8px;
        background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1);
        color:#4a7a9b; cursor:pointer; transition:all 0.16s ease;
      }
      .nd-icon-btn:hover { background:rgba(255,255,255,0.1); color:#b0cfe8; }

      .live-dot {
        width:7px; height:7px; border-radius:50%;
        background:#4ade80; position:relative; display:inline-block; flex-shrink:0;
      }
      .live-dot::after {
        content:''; position:absolute; inset:0; border-radius:50%;
        background:#4ade80; animation:ring-out 1.8s ease-out infinite;
      }

      .nd-dropdown {
        position:absolute; right:0; top:calc(100% + 6px);
        width:148px; z-index:200;
        background:#0f1c30; border:1px solid rgba(255,255,255,0.12);
        border-radius:10px; overflow:hidden;
        box-shadow:0 16px 40px rgba(0,0,0,0.65);
        animation:nd-fadein 0.14s ease both;
      }
      .nd-dd-item {
        padding:9px 14px; font-size:12px; color:#6b8faa;
        cursor:pointer; display:flex; align-items:center; gap:8px;
        border-bottom:1px solid rgba(255,255,255,0.05);
        font-family:'Inter',sans-serif; font-weight:600;
        transition:background 0.12s, color 0.12s;
      }
      .nd-dd-item:last-child { border-bottom:none; }
      .nd-dd-item:hover { background:rgba(255,255,255,0.06); color:#e8f4ff; }
    `;
    document.head.appendChild(s);
  }
}

// ── STATUS CONFIG ──────────────────────────────────────────────
const ST: Record<string,{color:string;bg:string;border:string}> = {
  online:   {color:"#4ade80",bg:"rgba(74,222,128,0.13)", border:"rgba(74,222,128,0.35)"},
  warning:  {color:"#fbbf24",bg:"rgba(251,191,36,0.13)", border:"rgba(251,191,36,0.35)"},
  critical: {color:"#f87171",bg:"rgba(248,113,113,0.13)",border:"rgba(248,113,113,0.35)"},
  offline:  {color:"#94a3b8",bg:"rgba(148,163,184,0.1)", border:"rgba(148,163,184,0.25)"},
};
const TYPE_C: Record<string,{color:string;bg:string;border:string}> = {
  Gas:   {color:"#fbbf24",bg:"rgba(251,191,36,0.13)", border:"rgba(251,191,36,0.35)"},
  Water: {color:"#22d3ee",bg:"rgba(34,211,238,0.13)",  border:"rgba(34,211,238,0.35)"},
};

const CARD: React.CSSProperties = {
  borderRadius:14, background:"#0f1c30",
  border:"1px solid rgba(255,255,255,0.12)",
  boxShadow:"0 2px 20px rgba(0,0,0,0.5)",
  position:"relative",
};

const TH: React.CSSProperties = {
  padding:"11px 14px", textAlign:"left",
  color:"#3a6080", fontSize:10, fontWeight:800,
  letterSpacing:"0.1em", textTransform:"uppercase",
};

function LeakBar({ pct }: { pct: number }) {
  const color = pct>=75?"#f87171":pct>=40?"#fbbf24":pct>0?"#4ade80":"#334155";
  return (
    <div style={{ display:"flex", alignItems:"center", gap:9 }}>
      <span style={{ fontFamily:"monospace", fontSize:12, fontWeight:700, color, minWidth:34, textAlign:"right" }}>{pct}%</span>
      <div style={{ width:90, height:5, borderRadius:999, background:"rgba(255,255,255,0.07)", overflow:"hidden" }}>
        <div style={{ width:`${pct}%`, height:"100%", borderRadius:999, background:color, transition:"width 0.4s" }} />
      </div>
    </div>
  );
}

export default function NodesPage() {
  const [nodes,    setNodes]    = useState<Node[]>([]);
  const [stats,    setStats]    = useState<any>(null);
  const [search,   setSearch]   = useState("");
  const [status,   setStatus]   = useState("all");
  const [pipeline, setPipeline] = useState("all");
  const [openMenu, setOpenMenu] = useState<string|null>(null);

  useEffect(() => {
    const h = () => setOpenMenu(null);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);

  const loadNodes = async () => {
    const [s, n] = await Promise.all([
      apiService.getDashboardStats(),
      apiService.getNodes(),
    ]);
    setNodes(n); setStats(s);
  };

  useEffect(() => {
    loadNodes().catch(console.error);
    const onUpdate = () => loadNodes().catch(console.error);
    window.addEventListener("civishield:data-updated", onUpdate);
    const interval = window.setInterval(onUpdate, 10000);
    return () => {
      window.removeEventListener("civishield:data-updated", onUpdate);
      window.clearInterval(interval);
    };
  }, []);

  const total    = stats?.totalNodes ?? nodes.length;
  const active   = stats?.activeNodes ?? nodes.filter(n=>n.status==="online").length;
  const offline  = total - active;
  const critical = nodes.filter(n=>n.status==="critical").length;
  const warning  = nodes.filter(n=>n.status==="warning").length;
  const gas      = nodes.filter(n=>n.pipelineType==="Gas").length;
  const water    = nodes.filter(n=>n.pipelineType==="Water").length;

  const filtered = nodes.filter(n => {
    const q = search.toLowerCase();
    return (
      (!q || n.id.toLowerCase().includes(q) || n.zone.toLowerCase().includes(q)) &&
      (status==="all" || n.status===status) &&
      (pipeline==="all" || n.pipelineType===pipeline)
    );
  });

  const statCards = [
    {title:"Total Nodes", value:total,    color:"#60a5fa", border:"rgba(96,165,250,.3)",   bg:"rgba(96,165,250,.12)",   icon:Layers       },
    {title:"Active",      value:active,   color:"#4ade80", border:"rgba(74,222,128,.3)",   bg:"rgba(74,222,128,.12)",   icon:Activity     },
    {title:"Critical",    value:critical, color:"#f87171", border:"rgba(248,113,113,.3)",  bg:"rgba(248,113,113,.12)",  icon:AlertTriangle},
    {title:"Warning",     value:warning,  color:"#fbbf24", border:"rgba(251,191,36,.3)",   bg:"rgba(251,191,36,.12)",   icon:AlertTriangle},
    {title:"Offline",     value:offline,  color:"#94a3b8", border:"rgba(148,163,184,.3)",  bg:"rgba(148,163,184,.12)",  icon:WifiOff      },
    {title:"Gas Nodes",   value:gas,      color:"#fbbf24", border:"rgba(251,191,36,.3)",   bg:"rgba(251,191,36,.12)",   icon:Wind         },
    {title:"Water Nodes", value:water,    color:"#22d3ee", border:"rgba(34,211,238,.3)",   bg:"rgba(34,211,238,.12)",   icon:Droplet      },
  ];

  return (
    <Layout>
      <div style={{ height:"calc(100vh - 56px)", background:"#080f1e", display:"flex", flexDirection:"column", overflow:"hidden", position:"relative", zIndex:10, paddingTop:16, paddingLeft:16, paddingRight:16, gap:12 }}>

        {/* ── PINNED TOP CARD ── */}
        <div style={{ flexShrink:0, borderRadius:16, background:"#0f1c30", border:"1px solid rgba(255,255,255,0.12)", boxShadow:"0 4px 32px rgba(0,0,0,0.6)", overflow:"hidden" }}>

          <div style={{ height:2, background:"linear-gradient(90deg,#60a5fa,#22d3ee,#4ade80,#fbbf24,#f87171)" }} />

          {/* Title row */}
          <div style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 18px 10px" }}>
            <div style={{ width:38, height:38, borderRadius:10, background:"rgba(96,165,250,0.15)", border:"1px solid rgba(96,165,250,0.35)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <Layers size={19} color="#60a5fa"/>
            </div>
            <div>
              <h1 style={{ fontSize:20, fontWeight:800, color:"#ffffff", margin:0, letterSpacing:"-0.02em" }}>Nodes</h1>
              <p style={{ color:"#4a7a9b", fontSize:12, margin:0, fontWeight:500 }}>Manage and monitor all IoT pipeline nodes</p>
            </div>
            <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ display:"flex", alignItems:"center", gap:7, background:"rgba(74,222,128,0.13)", border:"1px solid rgba(74,222,128,0.35)", borderRadius:20, padding:"4px 12px" }}>
                <span className="live-dot"/>
                <span style={{ color:"#4ade80", fontSize:12, fontWeight:700 }}>Live</span>
              </div>
              <button className="nd-icon-btn" onClick={() => loadNodes().catch(console.error)}><RefreshCw size={13}/></button>
            </div>
          </div>

          {/* Stat cards row 1 — 5 status cards */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:8, padding:"0 14px" }}>
            {statCards.slice(0,5).map(c => {
              const Icon = c.icon;
              return (
                <div key={c.title} className="nd-stat-card"
                  style={{ borderRadius:12, background:`linear-gradient(180deg,${c.bg},rgba(0,0,0,0.45))`, border:`1px solid ${c.border}`, padding:"11px 13px" }}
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
                      <div style={{ color:"#6b8faa", fontSize:10, fontWeight:600, marginBottom:3 }}>{c.title}</div>
                      <div style={{ color:"#ffffff", fontSize:24, fontWeight:800, lineHeight:1 }}>{c.value}</div>
                    </div>
                    <div style={{ width:30, height:30, borderRadius:8, background:`${c.color}28`, border:`1px solid ${c.color}50`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <Icon size={15} color={c.color}/>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Stat cards row 2 — Gas + Water */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, padding:"6px 14px 0" }}>
            {statCards.slice(5).map(c => {
              const Icon = c.icon;
              return (
                <div key={c.title} className="nd-stat-card"
                  style={{ borderRadius:12, background:`linear-gradient(180deg,${c.bg},rgba(0,0,0,0.45))`, border:`1px solid ${c.border}`, padding:"11px 15px", display:"flex", alignItems:"center", gap:12 }}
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
                  <div style={{ width:32, height:32, borderRadius:9, background:`${c.color}28`, border:`1px solid ${c.color}50`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <Icon size={16} color={c.color}/>
                  </div>
                  <div>
                    <div style={{ color:"#6b8faa", fontSize:11, fontWeight:600 }}>{c.title}</div>
                    <div style={{ color:"#ffffff", fontSize:24, fontWeight:800, lineHeight:1.1 }}>{c.value}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Search + filters */}
          <div style={{ margin:"10px 14px 14px", background:"#0b1628", border:"1px solid rgba(255,255,255,0.1)", borderRadius:11, padding:"10px 12px", display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, background:"#081222", border:"1px solid rgba(255,255,255,0.08)", borderRadius:9, padding:"7px 11px", flex:1, minWidth:180 }}>
              <Search size={13} color="#4a7a9b"/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search node ID or zone..."
                style={{ flex:1, background:"transparent", border:"none", outline:"none", color:"#e8f4ff", fontSize:12, fontWeight:500 }}
              />
            </div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {["all","online","warning","critical","offline"].map(s => (
                <button key={s} className={`nd-filter-btn${status===s?" nd-filter-active":""}`} onClick={()=>setStatus(s)}>
                  {s.charAt(0).toUpperCase()+s.slice(1)}
                </button>
              ))}
            </div>
            <div style={{ width:1, height:20, background:"rgba(255,255,255,0.08)" }} />
            <div style={{ display:"flex", gap:6 }}>
              {["all","Gas","Water"].map(p => (
                <button key={p} className={`nd-filter-btn${pipeline===p?" nd-filter-active":""}`} onClick={()=>setPipeline(p)}>
                  {p==="all"?"All Types":p}
                </button>
              ))}
            </div>
            <div style={{ marginLeft:"auto", color:"#3a6080", fontSize:11, fontWeight:600, whiteSpace:"nowrap" }}>
              {filtered.length} / {nodes.length} nodes
            </div>
          </div>

        </div>

        {/* ── TABLE — pinned header, scrollable rows ── */}
        <div style={{ flex:1, minHeight:0, display:"flex", flexDirection:"column", ...CARD, padding:0, overflow:"hidden", borderRadius:14, animation:"nd-fadein 0.4s ease 0.15s both" }}>

          {/* Pinned column headers */}
          <div style={{ flexShrink:0, borderRadius:"14px 14px 0 0" }}>
            <div style={{ display:"grid", gridTemplateColumns:"1.2fr 0.9fr 0.8fr 0.9fr 0.9fr 1.2fr 1.3fr", background:"rgba(255,255,255,0.03)", borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
              {["Node ID","Zone","Pipeline","Status","Last Seen","Leak Score","Actions"].map(h=>(
                <div key={h} style={TH}>{h}</div>
              ))}
            </div>
          </div>

          {/* Scrollable rows */}
          <div style={{ flex:1, minHeight:0, overflowY:"auto" }}>
            {filtered.length === 0 ? (
              <div style={{ padding:"60px 0", textAlign:"center", color:"#3a6080", fontSize:13, fontWeight:600 }}>
                No nodes match current filters
              </div>
            ) : (
              filtered.map((node, idx) => {
                const st  = ST[node.status]  ?? ST.offline;
                const tc  = TYPE_C[node.pipelineType] ?? TYPE_C.Gas;
                return (
                  <div key={node.id} className="nd-row" style={{ display:"grid", gridTemplateColumns:"1.2fr 0.9fr 0.8fr 0.9fr 0.9fr 1.2fr 1.3fr", alignItems:"center", animationDelay:`${idx*30+100}ms` }}>

                    {/* Node ID */}
                    <div style={{ padding:"12px 14px" }}>
                      <span style={{ color:"#7c9eff", fontSize:13, fontWeight:800, fontFamily:"monospace" }}>{node.id}</span>
                    </div>

                    {/* Zone */}
                    <div style={{ padding:"12px 14px" }}>
                      <span style={{ color:"#b0cfe8", fontSize:12, fontWeight:600 }}>{node.zone}</span>
                    </div>

                    {/* Pipeline */}
                    <div style={{ padding:"12px 14px" }}>
                      <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:tc.bg, color:tc.color, border:`1px solid ${tc.border}` }}>
                        {node.pipelineType==="Water" ? <Droplet size={10}/> : <Wind size={10}/>}
                        {node.pipelineType}
                      </span>
                    </div>

                    {/* Status */}
                    <div style={{ padding:"12px 14px" }}>
                      <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:st.bg, color:st.color, border:`1px solid ${st.border}` }}>
                        <span style={{ width:5, height:5, borderRadius:"50%", background:st.color, flexShrink:0,
                          animation:node.status==="critical"||node.status==="online"?"ring-out 2s ease-out infinite":"none" }} />
                        {node.status}
                      </span>
                    </div>

                    {/* Last Seen */}
                    <div style={{ padding:"12px 14px" }}>
                      <span style={{ color:"#4a7a9b", fontSize:12, fontWeight:500 }}>{node.lastSeen}</span>
                    </div>

                    {/* Leak Score */}
                    <div style={{ padding:"12px 14px" }}>
                      <LeakBar pct={node.leakScore ?? 0} />
                    </div>

                    {/* Actions — 3-dot always visible */}
                    <div style={{ padding:"12px 14px", display:"flex", alignItems:"center", position:"relative" }}
                      onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => setOpenMenu(openMenu === node.id ? null : node.id)}
                        style={{
                          width:32, height:32, borderRadius:8, cursor:"pointer",
                          background: openMenu===node.id ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.05)",
                          border: openMenu===node.id ? "1px solid rgba(255,255,255,0.2)" : "1px solid rgba(255,255,255,0.1)",
                          color: openMenu===node.id ? "#e8f4ff" : "#6b8faa",
                          display:"flex", alignItems:"center", justifyContent:"center",
                          transition:"all 0.15s ease",
                        }}
                        onMouseEnter={e=>{
                          if(openMenu!==node.id){
                            (e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.09)";
                            (e.currentTarget as HTMLElement).style.color="#b0cfe8";
                          }
                        }}
                        onMouseLeave={e=>{
                          if(openMenu!==node.id){
                            (e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.05)";
                            (e.currentTarget as HTMLElement).style.color="#6b8faa";
                          }
                        }}
                      >
                        <MoreVertical size={15}/>
                      </button>
                      {openMenu === node.id && (
                        <div className="nd-dropdown">
                          <div className="nd-dd-item"><Eye size={13}/> View Details</div>
                          <div className="nd-dd-item"><Power size={13}/> Toggle Node</div>
                          <div className="nd-dd-item"><BarChart3 size={13}/> Analytics</div>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })
            )}
          </div>

          {/* Footer count */}
          <div style={{ flexShrink:0, padding:"8px 16px", borderTop:"1px solid rgba(255,255,255,0.06)", textAlign:"right", color:"#3a6080", fontSize:11, fontWeight:600 }}>
            Showing {filtered.length} of {nodes.length} nodes
          </div>

        </div>

      </div>
    </Layout>
  );
}
