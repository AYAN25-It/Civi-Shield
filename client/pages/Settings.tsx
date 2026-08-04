import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import {
  Settings, Plus, Target, Sliders, Activity,
  Bell, RefreshCw, Users, Save, Trash2, Edit3,
  Check, X, Shield, Clock, UserPlus
} from "lucide-react";
import { apiService } from "@/services/api";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

if (typeof document !== "undefined") {
  const id = "civi-settings-v4";
  if (!document.getElementById(id)) {
    const s = document.createElement("style"); s.id = id;
    s.textContent = `
      * { font-family:'Inter',sans-serif; box-sizing:border-box; }
      @keyframes ring-out { 0%{transform:scale(1);opacity:0.7} 100%{transform:scale(2.6);opacity:0} }
      @keyframes cardFadeIn { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      @keyframes tableRowReveal { to { opacity:1; transform:translateX(0); } }
      .live-dot{width:7px;height:7px;border-radius:50%;background:#4ade80;position:relative;display:inline-block;flex-shrink:0;}
      .live-dot::after{content:'';position:absolute;inset:0;border-radius:50%;background:#4ade80;animation:ring-out 1.8s ease-out infinite;}
      .db-card { transition:transform 0.2s,box-shadow 0.2s,border-color 0.2s; }
      .db-card:hover { transform:translateY(-2px); box-shadow:0 16px 40px rgba(0,0,0,0.6) !important; border-color:rgba(255,255,255,0.18) !important; }
      .db-scroll::-webkit-scrollbar{width:4px} .db-scroll::-webkit-scrollbar-track{background:transparent} .db-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.12);border-radius:4px}
      .civi-input { width:100%; background:#0a1628; border:1px solid rgba(255,255,255,0.12); border-radius:9px; color:#e8f4ff; font-size:13px; font-weight:500; padding:9px 13px; outline:none; transition:border-color 0.2s,box-shadow 0.2s; }
      .civi-input::placeholder { color:#3a6080; }
      .civi-input:focus { border-color:rgba(34,211,238,0.5); box-shadow:0 0 0 3px rgba(34,211,238,0.08); }
      .civi-label { color:#6b8faa; font-size:11px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; margin-bottom:7px; display:block; }
      .civi-hint { color:#3a6080; font-size:11px; font-weight:500; margin-top:5px; }
      .add-btn { display:flex; align-items:center; justify-content:center; gap:8px; width:100%; padding:10px 18px; border-radius:10px; border:none; cursor:pointer; background:linear-gradient(135deg,#22d3ee,#3b82f6); color:#fff; font-size:13px; font-weight:700; transition:opacity 0.2s,transform 0.2s; }
      .add-btn:hover { opacity:0.88; transform:translateY(-1px); }
      .add-btn:active { transform:scale(0.97); }
      .save-btn { display:flex; align-items:center; gap:8px; padding:11px 26px; border-radius:10px; border:none; cursor:pointer; background:linear-gradient(135deg,#22d3ee,#3b82f6); color:#fff; font-size:13px; font-weight:700; transition:opacity 0.2s,transform 0.2s; }
      .save-btn:hover { opacity:0.88; transform:translateY(-1px); }
      .save-btn:disabled { opacity:0.5; cursor:not-allowed; transform:none; }
      .toggle-track { width:44px; height:24px; border-radius:12px; position:relative; cursor:pointer; transition:background 0.25s; flex-shrink:0; border:none; padding:0; }
      .toggle-thumb { position:absolute; top:3px; width:18px; height:18px; border-radius:50%; background:#fff; transition:left 0.25s cubic-bezier(0.22,1,0.36,1); box-shadow:0 1px 4px rgba(0,0,0,0.4); }
      .section-fade { animation:cardFadeIn 0.45s cubic-bezier(0.22,1,0.36,1) both; }
      .t-row { border-bottom:1px solid rgba(255,255,255,0.06); opacity:0; transform:translateX(-12px); }
      .t-row:hover { background:rgba(255,255,255,0.03) !important; }
      .icon-btn { background:none; border:none; cursor:pointer; padding:5px; border-radius:6px; display:flex; align-items:center; justify-content:center; transition:background 0.15s; }
      .icon-btn:hover { background:rgba(255,255,255,0.08); }
      .rate-pill { padding:8px 16px; border-radius:20px; font-size:12px; font-weight:700; cursor:pointer; border:none; transition:all 0.2s cubic-bezier(0.22,1,0.36,1); white-space:nowrap; }
      .cooldown-pill { padding:8px 16px; border-radius:20px; font-size:12px; font-weight:700; cursor:pointer; border:none; transition:all 0.2s cubic-bezier(0.22,1,0.36,1); white-space:nowrap; }
      .interval-pill { padding:8px 16px; border-radius:20px; font-size:12px; font-weight:700; cursor:pointer; border:none; transition:all 0.2s cubic-bezier(0.22,1,0.36,1); white-space:nowrap; }
    `;
    document.head.appendChild(s);
  }
}

interface NodeOverride {
  id: string; nodeId: string; zone: string; type: "Water"|"Gas";
  gasThreshold: number; pressureThreshold: number; editing?: boolean;
}
interface UserEntry {
  id: string; name: string; email: string; role: "Admin"|"Operator"|"Viewer"; active: boolean;
}

const REFRESH_OPTIONS  = [
  {label:"5s",  value:5,   color:"#f87171", desc:"Real-time"},
  {label:"15s", value:15,  color:"#fbbf24", desc:"Fast"},
  {label:"30s", value:30,  color:"#4ade80", desc:"Balanced"},
  {label:"1min",value:60,  color:"#22d3ee", desc:"Standard"},
  {label:"5min",value:300, color:"#60a5fa", desc:"Low power"},
];
const COOLDOWN_OPTIONS = [
  {label:"2 min", value:2,  color:"#f87171"},
  {label:"5 min", value:5,  color:"#fbbf24"},
  {label:"10 min",value:10, color:"#4ade80"},
  {label:"15 min",value:15, color:"#22d3ee"},
  {label:"30 min",value:30, color:"#60a5fa"},
];
const INTERVAL_OPTIONS = [
  {label:"30s", value:30,  color:"#f87171"},
  {label:"1min",value:60,  color:"#fbbf24"},
  {label:"2min",value:120, color:"#4ade80"},
  {label:"5min",value:300, color:"#22d3ee"},
];

const ROLE_COLORS: Record<string,{color:string;bg:string;border:string}> = {
  Admin:    {color:"#f87171", bg:"rgba(248,113,113,0.15)", border:"rgba(248,113,113,0.35)"},
  Operator: {color:"#fbbf24", bg:"rgba(251,191,36,0.15)",  border:"rgba(251,191,36,0.35)" },
  Viewer:   {color:"#60a5fa", bg:"rgba(96,165,250,0.15)",  border:"rgba(96,165,250,0.35)" },
};

const SettingsPage = () => {
  /* ── Add Node ── */
  const [nodeId, setNodeId]               = useState("");
  const [zone, setZone]                   = useState("");
  const [pipelineType, setPipelineType]   = useState<"Water"|"Gas"|"">("");

  /* ── Global thresholds / notifications ── */
  const [settings, setSettings] = useState({
    emailAlerts:true, smsAlerts:false, gasThreshold:30, pressureThreshold:3.5,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isAddingNode, setIsAddingNode] = useState(false);

  /* ── Per-node overrides ── */
  const [overrides, setOverrides] = useState<NodeOverride[]>([
    {id:"1",nodeId:"NODE-003",zone:"Zone A",type:"Gas",   gasThreshold:25,pressureThreshold:3.0},
    {id:"2",nodeId:"NODE-007",zone:"Zone B",type:"Water", gasThreshold:40,pressureThreshold:2.8},
    {id:"3",nodeId:"NODE-012",zone:"Zone C",type:"Gas",   gasThreshold:20,pressureThreshold:4.0},
  ]);
  const [editBuf, setEditBuf]   = useState<Partial<NodeOverride>>({});
  const [newOv, setNewOv]       = useState({nodeId:"",zone:"",type:"" as "Water"|"Gas"|"",gasThreshold:30,pressureThreshold:3.5});

  /* ── Refresh rate ── */
  const [refreshRate, setRefreshRate] = useState(30);
  const [countdown, setCountdown]     = useState(30);

  /* ── Cooldown ── */
  const [cooldown, setCooldown] = useState(10);

  /* ── Health check interval ── */
  const [healthInterval, setHealthInterval] = useState(60);

  /* ── Users ── */
  const [users, setUsers] = useState<UserEntry[]>([
    {id:"1",name:"Arjun Sharma",   email:"arjun@civishield.in",   role:"Admin",    active:true},
    {id:"2",name:"Priya Das",      email:"priya@civishield.in",   role:"Operator", active:true},
    {id:"3",name:"Rahul Mehta",    email:"rahul@civishield.in",   role:"Viewer",   active:false},
  ]);
  const [newUser, setNewUser] = useState({name:"",email:"",role:"" as "Admin"|"Operator"|"Viewer"|""});

  useEffect(() => {
    (async()=>{ try{ const s=await apiService.getSettings(); setSettings(s); }catch(e){console.error(e);} })();
  },[]);

  useEffect(()=>{
    setCountdown(refreshRate);
    const t=setInterval(()=>setCountdown(c=>c<=1?refreshRate:c-1),1000);
    return ()=>clearInterval(t);
  },[refreshRate]);

  const handleAddNode = async () => {
    if(!nodeId||!zone||!pipelineType){alert("Fill all node fields");return;}
    setIsAddingNode(true);
    try {
      const node = await apiService.createNode({ nodeId, zone, pipelineType });
      alert(`Node ${node.id} saved to local backend and added to the system.`);
      setNodeId(""); setZone(""); setPipelineType("");
    } catch (error: any) {
      alert(error?.message || "Could not add node");
    } finally {
      setIsAddingNode(false);
    }
  };

  const handleAddOverride = () => {
    if(!newOv.nodeId||!newOv.zone||!newOv.type){alert("Fill all override fields");return;}
    setOverrides(p=>[...p,{id:Date.now().toString(),nodeId:newOv.nodeId,zone:newOv.zone,type:newOv.type as "Water"|"Gas",gasThreshold:newOv.gasThreshold,pressureThreshold:newOv.pressureThreshold}]);
    setNewOv({nodeId:"",zone:"",type:"",gasThreshold:30,pressureThreshold:3.5});
  };
  const startEdit=(o:NodeOverride)=>{ setEditBuf({gasThreshold:o.gasThreshold,pressureThreshold:o.pressureThreshold}); setOverrides(p=>p.map(r=>({...r,editing:r.id===o.id}))); };
  const confirmEdit=(id:string)=>{ setOverrides(p=>p.map(r=>r.id===id?{...r,editing:false,gasThreshold:editBuf.gasThreshold??r.gasThreshold,pressureThreshold:editBuf.pressureThreshold??r.pressureThreshold}:r)); };
  const delOverride=(id:string)=>setOverrides(p=>p.filter(r=>r.id!==id));

  const handleAddUser=()=>{
    if(!newUser.name||!newUser.email||!newUser.role){alert("Fill all user fields");return;}
    setUsers(p=>[...p,{id:Date.now().toString(),name:newUser.name,email:newUser.email,role:newUser.role as "Admin"|"Operator"|"Viewer",active:true}]);
    setNewUser({name:"",email:"",role:""});
  };
  const toggleUserActive=(id:string)=>setUsers(p=>p.map(u=>u.id===id?{...u,active:!u.active}:u));
  const delUser=(id:string)=>setUsers(p=>p.filter(u=>u.id!==id));

  const handleSave=async()=>{ setIsSaving(true); try{await apiService.updateSettings(settings);alert("Settings saved!");}catch{alert("Error");} setIsSaving(false); };

  const CARD: React.CSSProperties = {
    borderRadius:14, background:"#0f1c30",
    border:"1px solid rgba(255,255,255,0.12)",
    boxShadow:"0 2px 20px rgba(0,0,0,0.5)",
    overflow:"hidden",
  };

  const SectionHead=({icon:Icon,color,bg,border,title,subtitle,badge}:{icon:React.ElementType;color:string;bg:string;border:string;title:string;subtitle:string;badge?:string})=>(
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"14px 18px",borderBottom:"1px solid rgba(255,255,255,0.08)"}}>
      <div style={{width:32,height:32,borderRadius:8,background:bg,border:`1px solid ${border}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
        <Icon size={15} color={color}/>
      </div>
      <div>
        <h2 style={{color:"#ffffff",fontWeight:700,fontSize:15,margin:0}}>{title}</h2>
        <p style={{color:"#4a7a9b",fontSize:12,margin:0,fontWeight:500}}>{subtitle}</p>
      </div>
      {badge&&<div style={{marginLeft:"auto",background:`${color}20`,border:`1px solid ${color}50`,borderRadius:20,padding:"3px 12px",fontSize:12,fontWeight:700,color}}>{badge}</div>}
    </div>
  );

  const Toggle=({checked,onChange}:{checked:boolean;onChange:(v:boolean)=>void})=>(
    <button className="toggle-track" style={{background:checked?"rgba(34,211,238,0.85)":"rgba(255,255,255,0.1)",border:`1px solid ${checked?"rgba(34,211,238,0.5)":"rgba(255,255,255,0.15)"}`}} onClick={()=>onChange(!checked)}>
      <div className="toggle-thumb" style={{left:checked?23:3}}/>
    </button>
  );

  const selRate   = REFRESH_OPTIONS.find(r=>r.value===refreshRate)!;
  const selCool   = COOLDOWN_OPTIONS.find(r=>r.value===cooldown)!;
  const selIntvl  = INTERVAL_OPTIONS.find(r=>r.value===healthInterval)!;

  return (
    <Layout>
      <div style={{height:"calc(100vh - 56px)",background:"#080f1e"}}
        className="flex flex-col overflow-hidden relative z-10 pt-16 px-4 gap-3">

        {/* ── PINNED HEADER ── */}
        <div className="flex-shrink-0" style={{borderRadius:16,background:"#0f1c30",border:"1px solid rgba(255,255,255,0.12)",boxShadow:"0 4px 32px rgba(0,0,0,0.6)",overflow:"hidden"}}>
          <div style={{height:2,background:"linear-gradient(90deg,#60a5fa,#22d3ee,#4ade80,#fbbf24,#f87171)"}}/>
          <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 18px"}}>
            <div style={{width:38,height:38,borderRadius:10,background:"rgba(96,165,250,0.15)",border:"1px solid rgba(96,165,250,0.35)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <Settings size={19} color="#60a5fa"/>
            </div>
            <div>
              <h1 style={{fontSize:21,fontWeight:800,color:"#ffffff",margin:0,letterSpacing:"-0.02em"}}>Settings</h1>
              <p style={{color:"#4a7a9b",fontSize:12,margin:0,fontWeight:500}}>System configuration and preferences</p>
            </div>
            <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:7,background:"rgba(74,222,128,0.13)",border:"1px solid rgba(74,222,128,0.35)",borderRadius:20,padding:"4px 12px"}}>
              <span className="live-dot"/><span style={{color:"#4ade80",fontSize:12,fontWeight:700}}>Live</span>
            </div>
          </div>
        </div>

        {/* ── SCROLLABLE ── */}
        <div className="flex-1 overflow-y-auto min-h-0 pb-4 db-scroll space-y-3">

          {/* 1 ── ADD NODE ── */}
          <div className="db-card section-fade" style={{...CARD,animationDelay:"0ms"}}>
            <SectionHead icon={Plus} color="#4ade80" bg="rgba(74,222,128,0.15)" border="rgba(74,222,128,0.35)" title="Add New Node" subtitle="Register a new pipeline monitoring node"/>
            <div style={{padding:"16px 18px"}}>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="civi-label">Node ID</label>
                  <input className="civi-input" placeholder="NODE-XXX" value={nodeId} onChange={e=>setNodeId(e.target.value)}/>
                </div>
                <div>
                  <label className="civi-label">Zone</label>
                  <input className="civi-input" placeholder="Zone A" value={zone} onChange={e=>setZone(e.target.value)}/>
                </div>
                <div>
                  <label className="civi-label">Pipeline Type</label>
                  <Select value={pipelineType} onValueChange={v=>setPipelineType(v as "Water"|"Gas")}>
                    <SelectTrigger style={{background:"#0a1628",border:"1px solid rgba(255,255,255,0.12)",borderRadius:9,color:pipelineType?"#e8f4ff":"#3a6080",fontSize:13,height:38}}>
                      <SelectValue placeholder="Select type"/>
                    </SelectTrigger>
                    <SelectContent style={{background:"#0f1c30",border:"1px solid rgba(255,255,255,0.12)"}}>
                      <SelectItem value="Water">Water</SelectItem>
                      <SelectItem value="Gas">Gas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div style={{display:"flex",alignItems:"flex-end"}}>
                  <button className="add-btn" onClick={handleAddNode} disabled={isAddingNode} style={{opacity:isAddingNode?0.65:1,cursor:isAddingNode?"not-allowed":"pointer"}}>
                    <Plus size={14}/> {isAddingNode ? "Saving..." : "Add Node"}
                  </button>
                </div>
              </div>
              <p className="civi-hint">Saved locally in Spring Boot/MongoDB. Your WiFi module can post readings to this node ID.</p>
            </div>
          </div>

          {/* 2 ── PER-NODE OVERRIDES ── */}
          <div className="db-card section-fade" style={{...CARD,animationDelay:"60ms"}}>
            <SectionHead icon={Target} color="#fbbf24" bg="rgba(251,191,36,0.15)" border="rgba(251,191,36,0.35)" title="Per-Node Threshold Overrides" subtitle="Override global thresholds for specific nodes" badge={`${overrides.length} active`}/>

            {/* add form */}
            <div style={{padding:"14px 18px",borderBottom:"1px solid rgba(255,255,255,0.07)",background:"rgba(251,191,36,0.03)"}}>
              <div style={{color:"#6b8faa",fontSize:11,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:10}}>Add Override</div>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                <div><label className="civi-label">Node ID</label><input className="civi-input" placeholder="NODE-XXX" value={newOv.nodeId} onChange={e=>setNewOv(p=>({...p,nodeId:e.target.value}))}/></div>
                <div><label className="civi-label">Zone</label><input className="civi-input" placeholder="Zone A" value={newOv.zone} onChange={e=>setNewOv(p=>({...p,zone:e.target.value}))}/></div>
                <div>
                  <label className="civi-label">Type</label>
                  <Select value={newOv.type} onValueChange={v=>setNewOv(p=>({...p,type:v as "Water"|"Gas"}))}>
                    <SelectTrigger style={{background:"#0a1628",border:"1px solid rgba(255,255,255,0.12)",borderRadius:9,color:newOv.type?"#e8f4ff":"#3a6080",fontSize:13,height:38}}>
                      <SelectValue placeholder="Type"/>
                    </SelectTrigger>
                    <SelectContent style={{background:"#0f1c30",border:"1px solid rgba(255,255,255,0.12)"}}>
                      <SelectItem value="Water">Water</SelectItem>
                      <SelectItem value="Gas">Gas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><label className="civi-label">Gas %</label><input className="civi-input" type="number" value={newOv.gasThreshold} onChange={e=>setNewOv(p=>({...p,gasThreshold:parseInt(e.target.value)}))}/></div>
                <div><label className="civi-label">Pressure (bar)</label><input className="civi-input" type="number" step="0.1" value={newOv.pressureThreshold} onChange={e=>setNewOv(p=>({...p,pressureThreshold:parseFloat(e.target.value)}))}/></div>
                <div style={{display:"flex",alignItems:"flex-end"}}><button className="add-btn" onClick={handleAddOverride}><Plus size={14}/> Add</button></div>
              </div>
            </div>

            {/* table */}
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead>
                  <tr style={{borderBottom:"1px solid rgba(255,255,255,0.1)"}}>
                    {["Node ID","Zone","Type","Gas Threshold","Pressure","Actions"].map(h=>(
                      <th key={h} style={{textAlign:"left",padding:"10px 14px",color:"#3a6080",fontSize:10,fontWeight:800,letterSpacing:"0.1em",textTransform:"uppercase"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {overrides.map((o,i)=>(
                    <tr key={o.id} className="t-row" style={{animation:`tableRowReveal 0.4s cubic-bezier(0.22,1,0.36,1) ${i*55+100}ms forwards`}}>
                      <td style={{padding:"11px 14px",color:"#7c9eff",fontSize:13,fontWeight:800,fontFamily:"monospace"}}>{o.nodeId}</td>
                      <td style={{padding:"11px 14px",color:"#b0cfe8",fontSize:13,fontWeight:600}}>{o.zone}</td>
                      <td style={{padding:"11px 14px"}}>
                        <span style={{padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700,background:o.type==="Gas"?"rgba(251,191,36,0.15)":"rgba(34,211,238,0.15)",color:o.type==="Gas"?"#fbbf24":"#22d3ee",border:`1px solid ${o.type==="Gas"?"rgba(251,191,36,0.4)":"rgba(34,211,238,0.4)"}`}}>{o.type}</span>
                      </td>
                      <td style={{padding:"11px 14px"}}>
                        {o.editing?<input className="civi-input" type="number" style={{width:80}} value={editBuf.gasThreshold??o.gasThreshold} onChange={e=>setEditBuf(p=>({...p,gasThreshold:parseInt(e.target.value)}))}/>
                          :<span style={{color:"#f87171",fontWeight:800,fontSize:13}}>{o.gasThreshold}%</span>}
                      </td>
                      <td style={{padding:"11px 14px"}}>
                        {o.editing?<input className="civi-input" type="number" step="0.1" style={{width:80}} value={editBuf.pressureThreshold??o.pressureThreshold} onChange={e=>setEditBuf(p=>({...p,pressureThreshold:parseFloat(e.target.value)}))}/>
                          :<span style={{color:"#22d3ee",fontWeight:800,fontSize:13}}>{o.pressureThreshold} bar</span>}
                      </td>
                      <td style={{padding:"11px 14px"}}>
                        <div style={{display:"flex",gap:4}}>
                          {o.editing?<>
                            <button className="icon-btn" onClick={()=>confirmEdit(o.id)} style={{color:"#4ade80"}}><Check size={15}/></button>
                            <button className="icon-btn" onClick={()=>setOverrides(p=>p.map(r=>r.id===o.id?{...r,editing:false}:r))} style={{color:"#f87171"}}><X size={15}/></button>
                          </>:<>
                            <button className="icon-btn" onClick={()=>startEdit(o)} style={{color:"#60a5fa"}}><Edit3 size={15}/></button>
                            <button className="icon-btn" onClick={()=>delOverride(o.id)} style={{color:"#f87171"}}><Trash2 size={15}/></button>
                          </>}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {overrides.length===0&&<tr><td colSpan={6} style={{padding:32,textAlign:"center",color:"#3a6080",fontSize:13}}>No overrides — all nodes use global thresholds</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3 ── GLOBAL THRESHOLD ── */}
          <div className="db-card section-fade" style={{...CARD,animationDelay:"120ms"}}>
            <SectionHead icon={Sliders} color="#fbbf24" bg="rgba(251,191,36,0.15)" border="rgba(251,191,36,0.35)" title="Global Threshold Configuration" subtitle="Default thresholds applied to all nodes without overrides"/>
            <div style={{padding:"16px 18px"}}>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="civi-label">Gas Leak Threshold (%)</label>
                  <input className="civi-input" type="number" value={settings.gasThreshold} onChange={e=>setSettings({...settings,gasThreshold:parseInt(e.target.value)})}/>
                  <p className="civi-hint">Alert when gas leak score exceeds this value</p>
                </div>
                <div>
                  <label className="civi-label">Pressure Threshold (bar)</label>
                  <input className="civi-input" type="number" step="0.1" value={settings.pressureThreshold} onChange={e=>setSettings({...settings,pressureThreshold:parseFloat(e.target.value)})}/>
                  <p className="civi-hint">Alert when pressure drops below this value</p>
                </div>
              </div>
            </div>
          </div>

          {/* 4 ── NODE HEALTH CHECK INTERVAL ── */}
          <div className="db-card section-fade" style={{...CARD,animationDelay:"180ms"}}>
            <SectionHead icon={Activity} color="#4ade80" bg="rgba(74,222,128,0.15)" border="rgba(74,222,128,0.35)" title="Node Health Check Interval" subtitle="How often nodes ping the server to confirm they are online" badge={selIntvl.label}/>
            <div style={{padding:"20px 18px"}}>
              <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:16}}>
                {INTERVAL_OPTIONS.map(opt=>{
                  const active=healthInterval===opt.value;
                  return(
                    <button key={opt.value} className="interval-pill"
                      style={{background:active?`${opt.color}22`:"rgba(255,255,255,0.05)",border:`1px solid ${active?opt.color+"80":"rgba(255,255,255,0.12)"}`,color:active?opt.color:"#6b8faa",boxShadow:active?`0 0 12px ${opt.color}30`:"none",transform:active?"scale(1.05)":"scale(1)"}}
                      onClick={()=>setHealthInterval(opt.value)}>
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="civi-hint">Nodes not responding within 3× interval will be marked <span style={{color:"#f87171",fontWeight:700}}>Offline</span>. Shorter intervals increase network traffic.</p>
            </div>
          </div>

          {/* 5 ── ALERT COOLDOWN ── */}
          <div className="db-card section-fade" style={{...CARD,animationDelay:"240ms"}}>
            <SectionHead icon={Clock} color="#22d3ee" bg="rgba(34,211,238,0.15)" border="rgba(34,211,238,0.35)" title="Alert Cooldown Period" subtitle="Minimum time before the same node can trigger the same alert again" badge={selCool.label}/>
            <div style={{padding:"20px 18px"}}>
              <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:16}}>
                {COOLDOWN_OPTIONS.map(opt=>{
                  const active=cooldown===opt.value;
                  return(
                    <button key={opt.value} className="cooldown-pill"
                      style={{background:active?`${opt.color}22`:"rgba(255,255,255,0.05)",border:`1px solid ${active?opt.color+"80":"rgba(255,255,255,0.12)"}`,color:active?opt.color:"#6b8faa",boxShadow:active?`0 0 12px ${opt.color}30`:"none",transform:active?"scale(1.05)":"scale(1)"}}
                      onClick={()=>setCooldown(opt.value)}>
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="civi-hint">Prevents alert spam. A node that already fired will stay quiet for this duration before re-alerting on the same issue.</p>
            </div>
          </div>

          {/* 6 ── DASHBOARD REFRESH RATE ── */}
          <div className="db-card section-fade" style={{...CARD,animationDelay:"300ms"}}>
            <SectionHead icon={RefreshCw} color="#22d3ee" bg="rgba(34,211,238,0.15)" border="rgba(34,211,238,0.35)" title="Dashboard Refresh Rate" subtitle="How often live data is fetched from the server"/>
            <div style={{padding:"20px 18px"}}>
              <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:20,flexWrap:"wrap"}}>
                <div style={{display:"flex",gap:10,flexWrap:"wrap",flex:1}}>
                  {REFRESH_OPTIONS.map(opt=>{
                    const active=refreshRate===opt.value;
                    return(
                      <button key={opt.value} className="rate-pill"
                        style={{background:active?`${opt.color}22`:"rgba(255,255,255,0.05)",border:`1px solid ${active?opt.color+"80":"rgba(255,255,255,0.12)"}`,color:active?opt.color:"#6b8faa",boxShadow:active?`0 0 12px ${opt.color}30`:"none",transform:active?"scale(1.05)":"scale(1)"}}
                        onClick={()=>setRefreshRate(opt.value)}>
                        <span style={{fontSize:14,fontWeight:800}}>{opt.label}</span>
                        <span style={{marginLeft:6,fontSize:10,opacity:0.7}}>{opt.desc}</span>
                      </button>
                    );
                  })}
                </div>
                {/* Countdown ring */}
                <div style={{position:"relative",width:52,height:52,flexShrink:0}}>
                  <svg width="52" height="52" style={{transform:"rotate(-90deg)"}}>
                    <circle cx="26" cy="26" r="22" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="3"/>
                    <circle cx="26" cy="26" r="22" fill="none" stroke={selRate.color} strokeWidth="3"
                      strokeDasharray={`${2*Math.PI*22}`}
                      strokeDashoffset={`${2*Math.PI*22*(1-countdown/refreshRate)}`}
                      strokeLinecap="round"
                      style={{transition:"stroke-dashoffset 0.9s linear,stroke 0.3s"}}/>
                  </svg>
                  <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:selRate.color}}>{countdown}s</div>
                </div>
              </div>
              <p className="civi-hint">⚡ Use 5s only during active incident monitoring — it significantly increases server load.</p>
            </div>
          </div>

          {/* 7 ── USER MANAGEMENT ── */}
          <div className="db-card section-fade" style={{...CARD,animationDelay:"360ms"}}>
            <SectionHead icon={Users} color="#60a5fa" bg="rgba(96,165,250,0.15)" border="rgba(96,165,250,0.35)" title="User Management" subtitle="Add and manage technician and operator access" badge={`${users.length} users`}/>

            {/* add user */}
            <div style={{padding:"14px 18px",borderBottom:"1px solid rgba(255,255,255,0.07)",background:"rgba(96,165,250,0.03)"}}>
              <div style={{color:"#6b8faa",fontSize:11,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:10}}>Add User</div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div><label className="civi-label">Full Name</label><input className="civi-input" placeholder="Technician name" value={newUser.name} onChange={e=>setNewUser(p=>({...p,name:e.target.value}))}/></div>
                <div><label className="civi-label">Email</label><input className="civi-input" placeholder="user@civishield.in" value={newUser.email} onChange={e=>setNewUser(p=>({...p,email:e.target.value}))}/></div>
                <div>
                  <label className="civi-label">Role</label>
                  <Select value={newUser.role} onValueChange={v=>setNewUser(p=>({...p,role:v as "Admin"|"Operator"|"Viewer"}))}>
                    <SelectTrigger style={{background:"#0a1628",border:"1px solid rgba(255,255,255,0.12)",borderRadius:9,color:newUser.role?"#e8f4ff":"#3a6080",fontSize:13,height:38}}>
                      <SelectValue placeholder="Select role"/>
                    </SelectTrigger>
                    <SelectContent style={{background:"#0f1c30",border:"1px solid rgba(255,255,255,0.12)"}}>
                      <SelectItem value="Admin">Admin</SelectItem>
                      <SelectItem value="Operator">Operator</SelectItem>
                      <SelectItem value="Viewer">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div style={{display:"flex",alignItems:"flex-end"}}><button className="add-btn" onClick={handleAddUser}><UserPlus size={14}/> Add User</button></div>
              </div>
            </div>

            {/* user table */}
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead>
                  <tr style={{borderBottom:"1px solid rgba(255,255,255,0.1)"}}>
                    {["Name","Email","Role","Status","Actions"].map(h=>(
                      <th key={h} style={{textAlign:"left",padding:"10px 14px",color:"#3a6080",fontSize:10,fontWeight:800,letterSpacing:"0.1em",textTransform:"uppercase"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u,i)=>{
                    const rc=ROLE_COLORS[u.role];
                    return(
                      <tr key={u.id} className="t-row" style={{animation:`tableRowReveal 0.4s cubic-bezier(0.22,1,0.36,1) ${i*55+100}ms forwards`}}>
                        <td style={{padding:"11px 14px"}}>
                          <div style={{display:"flex",alignItems:"center",gap:9}}>
                            <div style={{width:30,height:30,borderRadius:"50%",background:`${rc.color}20`,border:`1px solid ${rc.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:rc.color,flexShrink:0}}>
                              {u.name.split(" ").map(n=>n[0]).join("").slice(0,2)}
                            </div>
                            <span style={{color:"#b0cfe8",fontSize:13,fontWeight:600}}>{u.name}</span>
                          </div>
                        </td>
                        <td style={{padding:"11px 14px",color:"#6b8faa",fontSize:12,fontWeight:500}}>{u.email}</td>
                        <td style={{padding:"11px 14px"}}>
                          <span style={{padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700,background:rc.bg,color:rc.color,border:`1px solid ${rc.border}`}}>{u.role}</span>
                        </td>
                        <td style={{padding:"11px 14px"}}>
                          <Toggle checked={u.active} onChange={()=>toggleUserActive(u.id)}/>
                        </td>
                        <td style={{padding:"11px 14px"}}>
                          <button className="icon-btn" onClick={()=>delUser(u.id)} style={{color:"#f87171"}}><Trash2 size={15}/></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 8 ── NOTIFICATIONS ── */}
          <div className="db-card section-fade" style={{...CARD,animationDelay:"420ms"}}>
            <SectionHead icon={Bell} color="#22d3ee" bg="rgba(34,211,238,0.15)" border="rgba(34,211,238,0.35)" title="Notification Settings" subtitle="Configure how and when you receive system alerts"/>
            <div style={{padding:"4px 18px 4px"}}>
              {[
                {key:"emailAlerts" as const,label:"Email Alerts",   desc:"Receive all alerts via email"},
                {key:"smsAlerts"   as const,label:"SMS Alerts",     desc:"Receive critical alerts via SMS"},
              ].map((item,i)=>(
                <div key={item.key} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"16px 0",borderTop:i>0?"1px solid rgba(255,255,255,0.07)":"none"}}>
                  <div>
                    <p style={{color:"#b0cfe8",fontSize:13,fontWeight:700,margin:0}}>{item.label}</p>
                    <p style={{color:"#4a7a9b",fontSize:12,fontWeight:500,margin:"3px 0 0"}}>{item.desc}</p>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:11,fontWeight:700,color:settings[item.key]?"#4ade80":"#f87171"}}>{settings[item.key]?"ENABLED":"DISABLED"}</span>
                    {/* @ts-ignore */}
                    <Toggle checked={settings[item.key]} onChange={v=>setSettings({...settings,[item.key]:v})}/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SAVE */}
          <div style={{display:"flex",justifyContent:"flex-end",paddingBottom:8}}>
            <button className="save-btn" onClick={handleSave} disabled={isSaving}>
              <Save size={15}/>{isSaving?"Saving...":"Save Settings"}
            </button>
          </div>

        </div>
      </div>
    </Layout>
  );
};

export default SettingsPage;
