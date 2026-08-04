import { Link, useLocation } from "react-router-dom";
import { BarChart3, Map, Radio, AlertCircle, LineChart, Wrench, Settings, User, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

if (typeof document !== "undefined") {
  const id = "sidebar-v3";
  if (!document.getElementById(id)) {
    const s = document.createElement("style"); s.id = id;
    s.textContent = `
      @keyframes sb-scan { 0%{transform:translateY(-100%);opacity:0} 10%{opacity:1} 90%{opacity:1} 100%{transform:translateY(200%);opacity:0} }
      .sb-item {
        position:relative; display:flex; align-items:center; gap:12px; padding:9px 14px;
        border-radius:10px; text-decoration:none; color:#6b8faa;
        background:transparent; border:1px solid transparent;
        transition:background 0.18s,border-color 0.18s,color 0.18s,transform 0.15s,box-shadow 0.18s;
        cursor:pointer; font-size:0.875rem; font-weight:600; letter-spacing:0.015em;
      }
      .sb-item:hover { color:#e8f4ff !important; background:rgba(255,255,255,0.08) !important; border-color:rgba(255,255,255,0.15) !important; transform:translateX(3px); box-shadow:0 2px 14px rgba(0,0,0,0.5); }
      .sb-item:hover .sb-icon-box { background:rgba(255,255,255,0.12) !important; border-color:rgba(255,255,255,0.2) !important; }
      .sb-item:hover .sb-icon { color:#e8f4ff !important; }
      .sb-item.active { color:var(--c) !important; background:var(--bg) !important; border-color:var(--bd) !important; transform:none; }
      .sb-item.active .sb-icon-box { background:var(--ibg) !important; border-color:var(--ibd) !important; }
      .sb-item.active .sb-icon { color:var(--c) !important; }
      .sb-logout {
        display:flex; align-items:center; gap:12px; padding:9px 14px; width:100%;
        border-radius:10px; color:#6b8faa; background:transparent; border:1px solid transparent;
        cursor:pointer; font-size:0.875rem; font-weight:600; letter-spacing:0.015em;
        transition:background 0.18s,border-color 0.18s,color 0.18s,transform 0.15s;
      }
      .sb-logout:hover { color:#fca5a5 !important; background:rgba(239,68,68,0.14) !important; border-color:rgba(239,68,68,0.32) !important; transform:translateX(3px); }
      .sb-logout:hover .sb-lo-box { background:rgba(239,68,68,0.2) !important; border-color:rgba(239,68,68,0.38) !important; }
      .sb-logout:hover .sb-lo-icon { color:#fca5a5 !important; }
      .sb-section-label { font-size:0.6rem; font-weight:800; letter-spacing:0.2em; color:#1e3550; padding:0 14px 8px; text-transform:uppercase; }
    `;
    document.head.appendChild(s);
  }
}

const Sidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();

  const navItems = [
    { path:"/",            icon:BarChart3,   label:"Dashboard",   color:"#38bdf8" },
    { path:"/map",         icon:Map,         label:"Map View",    color:"#60a5fa" },
    { path:"/nodes",       icon:Radio,       label:"Nodes",       color:"#34d399" },
    { path:"/alerts",      icon:AlertCircle, label:"Alerts",      color:"#f87171" },
    { path:"/analytics",   icon:LineChart,   label:"Analytics",   color:"#a78bfa" },
    { path:"/maintenance", icon:Wrench,      label:"Maintenance", color:"#fbbf24" },
  ];
  const bottomItems = [
    { path:"/settings", icon:Settings, label:"Settings", color:"#94a3b8" },
    { path:"/profile",  icon:User,     label:"Profile",  color:"#94a3b8" },
  ];

  const NavItem = ({ path, icon:Icon, label, color }: { path:string; icon:any; label:string; color:string }) => {
    const active = location.pathname === path;
    const vars = active ? { "--c":color, "--bg":`${color}1a`, "--bd":`${color}45`, "--ibg":`${color}28`, "--ibd":`${color}55` } as React.CSSProperties : {};
    return (
      <Link to={path} className={`sb-item${active?" active":""}`} style={vars}>
        {active && <span style={{ position:"absolute", left:0, top:"18%", height:"64%", width:3, borderRadius:"0 3px 3px 0", background:color }}/>}
        <div className="sb-icon-box" style={{ width:32, height:32, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:8, background:active?`${color}28`:"rgba(255,255,255,0.07)", border:`1px solid ${active?`${color}50`:"rgba(255,255,255,0.1)"}`, transition:"background 0.18s,border-color 0.18s" }}>
          <Icon className="sb-icon" style={{ width:15, height:15, color:active?color:"#4a6a8a" }}/>
        </div>
        <span>{label}</span>
        {active && <div style={{ marginLeft:"auto", width:6, height:6, borderRadius:"50%", background:color }}/>}
      </Link>
    );
  };

  return (
    <aside style={{ position:"fixed", left:0, top:0, height:"100vh", width:256, zIndex:40, display:"flex", flexDirection:"column", overflow:"hidden", background:"#060d1a", borderRight:"1px solid rgba(255,255,255,0.1)", boxShadow:"4px 0 28px rgba(0,0,0,0.7)" }}>

      {/* Scan line */}
      <div style={{ position:"absolute", inset:0, pointerEvents:"none", overflow:"hidden", zIndex:0 }}>
        <div style={{ position:"absolute", left:0, right:0, height:"25%", background:"linear-gradient(180deg,transparent,rgba(255,255,255,0.025) 50%,transparent)", animation:"sb-scan 7s ease-in-out infinite" }}/>
      </div>
      {/* Grid */}
      <div style={{ position:"absolute", inset:0, pointerEvents:"none", backgroundImage:"repeating-linear-gradient(0deg,rgba(255,255,255,0.02) 0px,rgba(255,255,255,0.02) 1px,transparent 1px,transparent 32px),repeating-linear-gradient(90deg,rgba(255,255,255,0.02) 0px,rgba(255,255,255,0.02) 1px,transparent 1px,transparent 32px)" }}/>

      {/* LOGO */}
      <div style={{ display:"flex", alignItems:"center", gap:12, padding:"0 20px", height:64, flexShrink:0, borderBottom:"1px solid rgba(255,255,255,0.1)", position:"relative", zIndex:2 }}>
        <img src="/logo.png" alt="logo" style={{ width:34, height:34, flexShrink:0 }}/>
        <span style={{ fontSize:"0.95rem", fontWeight:900, letterSpacing:"0.1em", color:"#ddeeff", fontFamily:"Inter,sans-serif" }}>CIVI-SHIELD</span>
      </div>

      {/* MAIN NAV */}
      <nav style={{ flex:1, padding:"18px 10px", display:"flex", flexDirection:"column", gap:2, position:"relative", zIndex:2, overflowY:"auto" }}>
        <div className="sb-section-label">Navigation</div>
        {navItems.map(item=><NavItem key={item.path} {...item}/>)}
      </nav>

      {/* BOTTOM */}
      <div style={{ borderTop:"1px solid rgba(255,255,255,0.1)", padding:"12px 10px", display:"flex", flexDirection:"column", gap:2, position:"relative", zIndex:2 }}>
        <div className="sb-section-label">Account</div>
        {bottomItems.map(item=><NavItem key={item.path} {...item}/>)}
        <button onClick={()=>{ logout(); window.location.href="/login"; }} className="sb-logout">
          <div className="sb-lo-box" style={{ width:32, height:32, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:8, background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.22)", transition:"background 0.18s,border-color 0.18s" }}>
            <LogOut className="sb-lo-icon" style={{ width:15, height:15, color:"#7a2a2a" }}/>
          </div>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;