import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { User, Mail, Shield, LogOut, Lock, Eye, EyeOff, CheckCircle, XCircle } from "lucide-react";

// ── INJECT STYLES ─────────────────────────────────────────────
if (typeof document !== "undefined") {
  const id = "profile-v3-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `
      * { font-family:'Inter',sans-serif; box-sizing:border-box; }

      @keyframes pr-fadein { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      @keyframes ring-out  { 0%{transform:scale(1);opacity:0.7} 100%{transform:scale(2.6);opacity:0} }

      ::-webkit-scrollbar{width:4px}
      ::-webkit-scrollbar-track{background:transparent}
      ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.12);border-radius:4px}

      .pr-card {
        transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
      }
      .pr-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 16px 40px rgba(0,0,0,0.6) !important;
        border-color: rgba(255,255,255,0.18) !important;
      }

      .pr-input {
        width:100%; padding:10px 14px;
        background:rgba(255,255,255,0.05);
        border:1px solid rgba(255,255,255,0.1);
        border-radius:9px; color:#e8f4ff;
        font-size:13px; font-weight:500;
        font-family:'Inter',sans-serif;
        outline:none; transition:border-color 0.16s, background 0.16s;
      }
      .pr-input::placeholder { color:#3a6080; }
      .pr-input:focus {
        border-color:rgba(96,165,250,0.45);
        background:rgba(96,165,250,0.06);
      }

      .pr-btn {
        display:inline-flex; align-items:center; justify-content:center; gap:7px;
        padding:10px 20px; border-radius:9px;
        font-size:13px; font-weight:700;
        font-family:'Inter',sans-serif;
        cursor:pointer; border:1px solid;
        transition:all 0.18s ease; width:100%;
        white-space:nowrap;
      }
      .pr-btn-primary {
        background:rgba(96,165,250,0.15); border-color:rgba(96,165,250,0.35); color:#93c5fd;
      }
      .pr-btn-primary:hover { background:rgba(96,165,250,0.25); border-color:rgba(96,165,250,0.55); color:#bfdbfe; }

      .pr-btn-success {
        background:rgba(74,222,128,0.12); border-color:rgba(74,222,128,0.32); color:#86efac;
      }
      .pr-btn-success:hover { background:rgba(74,222,128,0.22); border-color:rgba(74,222,128,0.52); color:#bbf7d0; }

      .pr-btn-ghost {
        background:rgba(255,255,255,0.04); border-color:rgba(255,255,255,0.1); color:#6b8faa;
      }
      .pr-btn-ghost:hover { background:rgba(255,255,255,0.09); border-color:rgba(255,255,255,0.18); color:#b0cfe8; }

      .pr-btn-danger {
        background:rgba(248,113,113,0.12); border-color:rgba(248,113,113,0.32); color:#fca5a5;
      }
      .pr-btn-danger:hover { background:rgba(248,113,113,0.22); border-color:rgba(248,113,113,0.52); color:#fecaca; }

      .live-dot {
        width:7px; height:7px; border-radius:50%;
        background:#4ade80; position:relative; display:inline-block; flex-shrink:0;
      }
      .live-dot::after {
        content:''; position:absolute; inset:0; border-radius:50%;
        background:#4ade80; animation:ring-out 1.8s ease-out infinite;
      }
    `;
    document.head.appendChild(s);
  }
}

const CARD: React.CSSProperties = {
  borderRadius: 14, background: "#0f1c30",
  border: "1px solid rgba(255,255,255,0.12)",
  boxShadow: "0 2px 20px rgba(0,0,0,0.5)",
  padding: "20px 22px", position: "relative", overflow: "hidden",
};

const LABEL: React.CSSProperties = {
  color: "#3a6080", fontSize: 10, fontWeight: 800,
  letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6, display: "block",
};

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showPwSection,  setShowPwSection]  = useState(false);
  const [currentPw,      setCurrentPw]      = useState("");
  const [newPw,          setNewPw]          = useState("");
  const [confirmPw,      setConfirmPw]      = useState("");
  const [showCurrent,    setShowCurrent]    = useState(false);
  const [showNew,        setShowNew]        = useState(false);
  const [showConfirm,    setShowConfirm]    = useState(false);
  const [pwSuccess,      setPwSuccess]      = useState(false);

  const handleChangePassword = () => {
    if (!currentPw || !newPw || !confirmPw) { alert("Please fill in all password fields"); return; }
    if (newPw !== confirmPw) { alert("Passwords do not match"); return; }
    setPwSuccess(true);
    setCurrentPw(""); setNewPw(""); setConfirmPw("");
    setTimeout(() => { setPwSuccess(false); setShowPwSection(false); }, 2000);
  };

  const handleLogout = () => { logout(); navigate("/login"); };

  const PwInput = ({ value, onChange, placeholder, show, toggle }: any) => (
    <div style={{ position:"relative" }}>
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="pr-input"
        style={{ paddingRight:42 }}
      />
      <button
        type="button"
        onClick={toggle}
        style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#3a6080", display:"flex", alignItems:"center" }}
      >
        {show ? <EyeOff size={14}/> : <Eye size={14}/>}
      </button>
    </div>
  );

  return (
    <Layout>
      <div style={{ height:"calc(100vh - 56px)", background:"#080f1e", display:"flex", flexDirection:"column", overflow:"hidden", position:"relative", zIndex:10, paddingTop:16, paddingLeft:16, paddingRight:16, gap:12 }}>

        {/* ── PINNED TOP CARD ── */}
        <div style={{ flexShrink:0, borderRadius:16, background:"#0f1c30", border:"1px solid rgba(255,255,255,0.12)", boxShadow:"0 4px 32px rgba(0,0,0,0.6)", overflow:"hidden" }}>

          <div style={{ height:2, background:"linear-gradient(90deg,#60a5fa,#22d3ee,#4ade80,#fbbf24,#f87171)" }} />

          <div style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 18px 16px" }}>

            {/* Avatar */}
            <div style={{ width:64, height:64, borderRadius:16, background:"linear-gradient(135deg,#22d3ee,#3b82f6)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, border:"2px solid rgba(96,165,250,0.35)", boxShadow:"0 0 0 4px rgba(96,165,250,0.1)" }}>
              <User size={28} color="#fff"/>
            </div>

            {/* Name + meta */}
            <div style={{ flex:1 }}>
              <h1 style={{ fontSize:22, fontWeight:800, color:"#ffffff", margin:"0 0 5px", letterSpacing:"-0.02em" }}>
                {user?.name ?? "Admin User"}
              </h1>
              <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
                <span style={{ display:"flex", alignItems:"center", gap:5, color:"#6b8faa", fontSize:13, fontWeight:500 }}>
                  <Mail size={13} color="#4a7a9b"/> {user?.email ?? "admin@civishield.com"}
                </span>
                <div style={{ width:1, height:14, background:"rgba(255,255,255,0.1)" }} />
                <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"2px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:"rgba(34,211,238,0.13)", color:"#22d3ee", border:"1px solid rgba(34,211,238,0.35)" }}>
                  <Shield size={11}/> {user?.role ?? "Administrator"}
                </span>
              </div>
            </div>

            {/* Status */}
            <div style={{ display:"flex", alignItems:"center", gap:7, background:"rgba(74,222,128,0.13)", border:"1px solid rgba(74,222,128,0.35)", borderRadius:20, padding:"4px 12px" }}>
              <span className="live-dot"/>
              <span style={{ color:"#4ade80", fontSize:12, fontWeight:700 }}>Active Session</span>
            </div>
          </div>
        </div>

        {/* ── SCROLLABLE CONTENT ── */}
        <div style={{ flex:1, minHeight:0, overflowY:"auto", display:"flex", flexDirection:"column", gap:12, paddingBottom:16 }}>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>

            {/* ── SECURITY CARD ── */}
            <div className="pr-card" style={{ ...CARD, animation:"pr-fadein 0.4s ease 0.05s both" }}>
              <div style={{ display:"flex", alignItems:"center", gap:9, marginBottom:16 }}>
                <div style={{ width:32, height:32, borderRadius:8, background:"rgba(96,165,250,0.15)", border:"1px solid rgba(96,165,250,0.3)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <Lock size={15} color="#60a5fa"/>
                </div>
                <div>
                  <div style={{ color:"#ffffff", fontWeight:700, fontSize:15 }}>Security</div>
                  <div style={{ color:"#4a7a9b", fontSize:11, fontWeight:500 }}>Manage your password</div>
                </div>
              </div>

              <button className="pr-btn pr-btn-primary" onClick={() => setShowPwSection(!showPwSection)}>
                <Lock size={13}/> {showPwSection ? "Cancel" : "Change Password"}
              </button>

              {showPwSection && (
                <div style={{ marginTop:16, paddingTop:16, borderTop:"1px solid rgba(255,255,255,0.07)", display:"flex", flexDirection:"column", gap:12, animation:"pr-fadein 0.3s ease both" }}>

                  <div>
                    <label style={LABEL}>Current Password</label>
                    <PwInput value={currentPw} onChange={setCurrentPw} placeholder="Enter current password" show={showCurrent} toggle={()=>setShowCurrent(!showCurrent)} />
                  </div>
                  <div>
                    <label style={LABEL}>New Password</label>
                    <PwInput value={newPw} onChange={setNewPw} placeholder="Enter new password" show={showNew} toggle={()=>setShowNew(!showNew)} />
                  </div>
                  <div>
                    <label style={LABEL}>Confirm New Password</label>
                    <PwInput value={confirmPw} onChange={setConfirmPw} placeholder="Confirm new password" show={showConfirm} toggle={()=>setShowConfirm(!showConfirm)} />
                  </div>

                  {pwSuccess && (
                    <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 14px", background:"rgba(74,222,128,0.1)", border:"1px solid rgba(74,222,128,0.3)", borderRadius:9, color:"#4ade80", fontSize:13, fontWeight:600 }}>
                      <CheckCircle size={14}/> Password changed successfully!
                    </div>
                  )}

                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                    <button className="pr-btn pr-btn-success" onClick={handleChangePassword}>
                      <CheckCircle size={13}/> Save
                    </button>
                    <button className="pr-btn pr-btn-ghost" onClick={()=>{ setShowPwSection(false); setCurrentPw(""); setNewPw(""); setConfirmPw(""); }}>
                      <XCircle size={13}/> Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ── SESSION CARD ── */}
            <div className="pr-card" style={{ ...CARD, animation:"pr-fadein 0.4s ease 0.1s both" }}>
              <div style={{ display:"flex", alignItems:"center", gap:9, marginBottom:16 }}>
                <div style={{ width:32, height:32, borderRadius:8, background:"rgba(248,113,113,0.15)", border:"1px solid rgba(248,113,113,0.3)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <LogOut size={15} color="#f87171"/>
                </div>
                <div>
                  <div style={{ color:"#ffffff", fontWeight:700, fontSize:15 }}>Session</div>
                  <div style={{ color:"#4a7a9b", fontSize:11, fontWeight:500 }}>Sign out of your account</div>
                </div>
              </div>

              <p style={{ color:"#6b8faa", fontSize:13, fontWeight:500, marginBottom:16, lineHeight:1.6 }}>
                You are currently signed in as <span style={{ color:"#b0cfe8", fontWeight:700 }}>{user?.name ?? "Admin"}</span>. Logging out will end your current session.
              </p>

              <button className="pr-btn pr-btn-danger" onClick={handleLogout}>
                <LogOut size={13}/> Sign Out
              </button>
            </div>

          </div>

          {/* ── ACCOUNT INFORMATION ── */}
          <div className="pr-card" style={{ ...CARD, animation:"pr-fadein 0.4s ease 0.15s both" }}>
            <div style={{ display:"flex", alignItems:"center", gap:9, marginBottom:16 }}>
              <div style={{ width:32, height:32, borderRadius:8, background:"rgba(34,211,238,0.15)", border:"1px solid rgba(34,211,238,0.3)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Shield size={15} color="#22d3ee"/>
              </div>
              <div>
                <div style={{ color:"#ffffff", fontWeight:700, fontSize:15 }}>Account Information</div>
                <div style={{ color:"#4a7a9b", fontSize:11, fontWeight:500 }}>Your account details</div>
              </div>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
              {[
                { label:"Account Status", value:"Active",        color:"#4ade80", bg:"rgba(74,222,128,0.13)",   border:"rgba(74,222,128,0.3)"   },
                { label:"Account Type",   value:"Administrator", color:"#22d3ee", bg:"rgba(34,211,238,0.13)",   border:"rgba(34,211,238,0.3)"   },
                { label:"Member Since",   value:"2024",          color:"#fbbf24", bg:"rgba(251,191,36,0.13)",   border:"rgba(251,191,36,0.3)"   },
              ].map(row => (
                <div key={row.label} style={{ background:"rgba(255,255,255,0.03)", borderRadius:10, padding:"14px 16px", border:"1px solid rgba(255,255,255,0.07)", display:"flex", flexDirection:"column", gap:8 }}>
                  <div style={{ color:"#3a6080", fontSize:10, fontWeight:800, letterSpacing:"0.1em", textTransform:"uppercase" }}>{row.label}</div>
                  <span style={{ display:"inline-flex", alignItems:"center", padding:"3px 11px", borderRadius:20, fontSize:12, fontWeight:700, background:row.bg, color:row.color, border:`1px solid ${row.border}`, alignSelf:"flex-start" }}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}
