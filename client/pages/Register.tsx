import { useState } from "react";
import { motion } from "framer-motion";
import { User, Phone, Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { authApi } from "@/services/api";

// Inject styles
if (typeof document !== "undefined") {
  const id = "register-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `

      .rg-root * { font-family: 'Inter', sans-serif; box-sizing: border-box; }

      @keyframes rg-grid     { 0% { transform: translateY(0); } 100% { transform: translateY(40px); } }
      @keyframes rg-scan     { 0% { top: -4px; opacity: 0.6; } 100% { top: 100%; opacity: 0; } }
      @keyframes rg-logo     { 0%,100% { filter: drop-shadow(0 0 12px #3b82f6) drop-shadow(0 0 24px #1d4ed888); } 50% { filter: drop-shadow(0 0 20px #60a5fa) drop-shadow(0 0 40px #3b82f655); } }
      @keyframes rg-ring     { 0% { transform: translate(-50%,-50%) scale(0.7); opacity: 0.5; } 100% { transform: translate(-50%,-50%) scale(2.2); opacity: 0; } }
      @keyframes rg-particle { 0% { transform: translateY(0) scale(1); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 0.7; } 100% { transform: translateY(-150px) scale(0.3); opacity: 0; } }
      @keyframes spin        { to { transform: rotate(360deg); } }

      @keyframes rg-strength-fill {
        from { width: 0%; }
        to   { width: var(--target-w); }
      }

      .rg-input {
        transition: all 0.2s ease;
        position: relative;
      }
      .rg-input::after {
        content: '';
        position: absolute; bottom: 0; left: 50%; right: 50%;
        height: 1px; background: #3b82f6;
        transition: left 0.3s ease, right 0.3s ease;
        border-radius: 0 0 8px 8px;
      }
      .rg-input:focus-within::after { left: 0; right: 0; }

      .rg-btn {
        position: relative; overflow: hidden;
        transition: transform 0.15s, box-shadow 0.15s;
      }
      .rg-btn::before {
        content: '';
        position: absolute; top: 0; left: -100%;
        width: 100%; height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
        transition: left 0.4s;
      }
      .rg-btn:hover::before { left: 100%; }
      .rg-btn:hover { transform: translateY(-1px); box-shadow: 0 0 36px rgba(59,130,246,0.55), 0 8px 24px rgba(0,0,0,0.4) !important; }
      .rg-btn:active { transform: scale(0.99); }
    `;
    document.head.appendChild(s);
  }
}

const PARTICLES = [
  { left: "8%",  delay: "0s",   dur: "3.6s", color: "#3b82f6" },
  { left: "24%", delay: "0.8s", dur: "4.2s", color: "#06b6d4" },
  { left: "44%", delay: "0.3s", dur: "3.9s", color: "#6366f1" },
  { left: "62%", delay: "1.3s", dur: "4.5s", color: "#3b82f6" },
  { left: "78%", delay: "0.6s", dur: "3.7s", color: "#22c55e" },
  { left: "90%", delay: "1.8s", dur: "4.1s", color: "#06b6d4" },
];

// Password strength
function getStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8)           score++;
  if (/[A-Z]/.test(pw))         score++;
  if (/[0-9]/.test(pw))         score++;
  if (/[^A-Za-z0-9]/.test(pw))  score++;
  return score;
}
const STRENGTH_LABELS = ["", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = ["", "#ef4444", "#f59e0b", "#06b6d4", "#22c55e"];

// Reusable input field
function Field({
  icon: Icon, type = "text", placeholder, value, onChange,
  extra,
}: {
  icon: any; type?: string; placeholder: string;
  value: string; onChange: (v: string) => void;
  extra?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div
      className="rg-input"
      style={{
        display: "flex", alignItems: "center", gap: 11,
        background: focused ? "rgba(59,130,246,0.06)" : "rgba(255,255,255,0.03)",
        border: `1px solid ${focused ? "rgba(59,130,246,0.4)" : "rgba(255,255,255,0.08)"}`,
        borderRadius: 12, padding: "12px 14px",
        transition: "all 0.2s",
      }}
    >
      <Icon size={15} color={focused ? "#3b82f6" : "#334155"} style={{ flexShrink: 0 }}/>
      <input
        type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        required
        style={{
          background: "transparent", border: "none", outline: "none",
          width: "100%", color: "#e2e8f0", fontSize: 13,
          fontFamily: "'Inter', sans-serif",
        }}
      />
      {extra}
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "", surname: "", phone: "", email: "", password: "", confirmPassword: "",
  });
  const [loading, setLoading]     = useState(false);
  const [showPw, setShowPw]       = useState(false);
  const [showCpw, setShowCpw]     = useState(false);
  const [focusPw, setFocusPw]     = useState(false);
  const [focusCpw, setFocusCpw]   = useState(false);

  const upd = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const strength   = getStrength(form.password);
  const pwMatch    = form.confirmPassword && form.password === form.confirmPassword;
  const pwMismatch = form.confirmPassword && form.password !== form.confirmPassword;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { alert("Passwords do not match"); return; }
    setLoading(true);
    try {
      const fullName = `${form.name} ${form.surname}`.trim();
      await authApi.register({
        fullName,
        email: form.email,
        phoneNumber: form.phone.trim(),
        password: form.password,
        role: "ADMIN",
      });
      alert("Account created successfully");
      navigate("/login");
    } catch (error) {
      console.error("Registration failed", error);
      alert(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="rg-root"
      style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "radial-gradient(ellipse at 40% 30%, #0b1a36 0%, #050d1c 45%, #020610 100%)",
        position: "relative", overflow: "hidden", padding: "20px 16px",
      }}
    >
      {/* Grid */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)`,
        backgroundSize: "40px 40px", animation: "rg-grid 6s linear infinite",
      }}/>

      {/* Glows */}
      <div style={{ position: "absolute", top: "-5%", left: "20%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 65%)" }}/>
      <div style={{ position: "absolute", bottom: "0%", right: "15%", width: 350, height: 350, borderRadius: "50%", background: "radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 65%)" }}/>

      {/* Scanline */}
      <div style={{ position: "absolute", left: 0, right: 0, height: 3, background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.35), rgba(6,182,212,0.25), transparent)", animation: "rg-scan 3s linear infinite" }}/>

      {/* Particles */}
      {PARTICLES.map((p, i) => (
        <div key={i} style={{ position: "absolute", bottom: "8%", left: p.left, width: 3, height: 3, borderRadius: "50%", background: p.color, boxShadow: `0 0 6px ${p.color}`, animation: `rg-particle ${p.dur} ease-out ${p.delay} infinite` }}/>
      ))}

      {/* ── Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 420 }}
      >
        {/* Glow border */}
        <div style={{ position: "absolute", inset: -1, borderRadius: 22, background: "linear-gradient(135deg, rgba(59,130,246,0.28), rgba(99,102,241,0.14), rgba(6,182,212,0.18))", zIndex: -1 }}/>

        <div style={{
          background: "linear-gradient(160deg, #0d1424 0%, #080f1c 50%, #050a14 100%)",
          borderRadius: 20, padding: "32px 28px 28px",
          border: "1px solid rgba(255,255,255,0.06)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.04)",
        }}>

          {/* Top accent */}
          <div style={{ position: "absolute", top: 0, left: "20%", right: "20%", height: 1, background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.7), transparent)" }}/>

          {/* ── Logo ── */}
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <div style={{ position: "relative", display: "inline-block", marginBottom: 14 }}>
              {[1, 2].map(i => (
                <div key={i} style={{ position: "absolute", top: "50%", left: "50%", width: 60, height: 60, borderRadius: "50%", border: "1px solid rgba(59,130,246,0.25)", animation: `rg-ring 2.5s ease-out ${i * 0.8}s infinite` }}/>
              ))}
              <img src="/logo.png" style={{ width: 48, height: 48, position: "relative", zIndex: 1, animation: "rg-logo 3s ease-in-out infinite" }} alt="logo"/>
            </div>
            <h1 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 22, fontWeight: 700, color: "#f1f5f9", letterSpacing: "0.25em", margin: "0 0 4px", textShadow: "0 0 16px rgba(59,130,246,0.35)" }}>
              CIVI-SHIELD
            </h1>
            <p style={{ color: "#334155", fontSize: 11, margin: "0 0 4px", letterSpacing: "0.06em" }}>Create your account</p>
            <div style={{ height: 1, margin: "14px 0 0", background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.3), transparent)" }}/>
          </div>

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>

            {/* Name + Surname row */}
            <div style={{ display: "flex", gap: 10 }}>
              <Field icon={User} placeholder="First Name" value={form.name}    onChange={v => upd("name", v)}/>
              <Field icon={User} placeholder="Last Name"  value={form.surname} onChange={v => upd("surname", v)}/>
            </div>

            <Field icon={Phone} type="tel"   placeholder="Phone Number"    value={form.phone} onChange={v => upd("phone", v)}/>
            <Field icon={Mail}  type="email" placeholder="Email Address"   value={form.email} onChange={v => upd("email", v)}/>

            {/* Password with show/hide + strength */}
            <div>
              <div
                className="rg-input"
                style={{
                  display: "flex", alignItems: "center", gap: 11, position: "relative",
                  background: focusPw ? "rgba(59,130,246,0.06)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${focusPw ? "rgba(59,130,246,0.4)" : "rgba(255,255,255,0.08)"}`,
                  borderRadius: 12, padding: "12px 14px", transition: "all 0.2s",
                }}
              >
                <Lock size={15} color={focusPw ? "#3b82f6" : "#334155"} style={{ flexShrink: 0 }}/>
                <input
                  type={showPw ? "text" : "password"} value={form.password} placeholder="Password"
                  onChange={e => upd("password", e.target.value)}
                  onFocus={() => setFocusPw(true)} onBlur={() => setFocusPw(false)}
                  required
                  style={{ background: "transparent", border: "none", outline: "none", width: "100%", color: "#e2e8f0", fontSize: 13, fontFamily: "'Inter', sans-serif" }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ background: "none", border: "none", cursor: "pointer", color: "#334155", display: "flex", padding: 0, flexShrink: 0 }}>
                  {showPw ? <EyeOff size={14}/> : <Eye size={14}/>}
                </button>
              </div>

              {/* Strength bar */}
              {form.password.length > 0 && (
                <div style={{ marginTop: 7, display: "flex", gap: 4, alignItems: "center" }}>
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} style={{ flex: 1, height: 3, borderRadius: 3, background: i <= strength ? STRENGTH_COLORS[strength] : "rgba(255,255,255,0.07)", transition: "background 0.3s", boxShadow: i <= strength ? `0 0 6px ${STRENGTH_COLORS[strength]}66` : "none" }}/>
                  ))}
                  <span style={{ color: STRENGTH_COLORS[strength], fontSize: 10, fontWeight: 600, marginLeft: 6, minWidth: 36 }}>{STRENGTH_LABELS[strength]}</span>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div
              className="rg-input"
              style={{
                display: "flex", alignItems: "center", gap: 11, position: "relative",
                background: focusCpw ? "rgba(59,130,246,0.06)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${pwMismatch ? "rgba(239,68,68,0.4)" : pwMatch ? "rgba(34,197,94,0.4)" : focusCpw ? "rgba(59,130,246,0.4)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: 12, padding: "12px 14px", transition: "all 0.2s",
              }}
            >
              <Lock size={15} color={pwMismatch ? "#ef4444" : pwMatch ? "#22c55e" : focusCpw ? "#3b82f6" : "#334155"} style={{ flexShrink: 0 }}/>
              <input
                type={showCpw ? "text" : "password"} value={form.confirmPassword} placeholder="Confirm Password"
                onChange={e => upd("confirmPassword", e.target.value)}
                onFocus={() => setFocusCpw(true)} onBlur={() => setFocusCpw(false)}
                required
                style={{ background: "transparent", border: "none", outline: "none", width: "100%", color: "#e2e8f0", fontSize: 13, fontFamily: "'Inter', sans-serif" }}
              />
              <button type="button" onClick={() => setShowCpw(!showCpw)} style={{ background: "none", border: "none", cursor: "pointer", color: "#334155", display: "flex", padding: 0, flexShrink: 0 }}>
                {showCpw ? <EyeOff size={14}/> : <Eye size={14}/>}
              </button>
            </div>
            {pwMismatch && <p style={{ color: "#ef4444", fontSize: 11, margin: "-4px 0 0 2px" }}>Passwords do not match</p>}
            {pwMatch    && <p style={{ color: "#22c55e", fontSize: 11, margin: "-4px 0 0 2px" }}>Passwords match ✓</p>}

            {/* Submit */}
            <button
              type="submit"
              className="rg-btn"
              disabled={loading}
              style={{
                marginTop: 6,
                width: "100%", padding: "14px",
                borderRadius: 12, border: "none", cursor: "pointer",
                background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #4f46e5 100%)",
                boxShadow: "0 0 24px rgba(37,99,235,0.45), 0 4px 16px rgba(0,0,0,0.3)",
                color: "#fff", fontSize: 14, fontWeight: 700,
                fontFamily: "'Inter', sans-serif", letterSpacing: "0.06em",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                opacity: loading ? 0.8 : 1,
              }}
            >
              {loading ? (
                <>
                  <div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", animation: "spin 0.7s linear infinite" }}/>
                  Creating Account...
                </>
              ) : (
                <>Create Account <ArrowRight size={16}/></>
              )}
            </button>

            {/* Login link */}
            <p style={{ textAlign: "center", color: "#334155", fontSize: 13, margin: "4px 0 0" }}>
              Already have an account?{" "}
              <button
                type="button" onClick={() => navigate("/login")}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#3b82f6", fontWeight: 600, fontSize: 13, fontFamily: "'Inter', sans-serif", transition: "color 0.15s" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#60a5fa")}
                onMouseLeave={e => (e.currentTarget.style.color = "#3b82f6")}
              >
                Sign In
              </button>
            </p>

          </form>
        </div>
      </motion.div>
    </div>
  );
}
