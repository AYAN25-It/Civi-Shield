import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

// Inject styles
if (typeof document !== "undefined") {
  const id = "login-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `

      .login-root { font-family: 'Inter', sans-serif; }

      @keyframes float-particle {
        0%, 100% { transform: translateY(0px) translateX(0px); opacity: 0; }
        10%       { opacity: 1; }
        90%       { opacity: 1; }
        100%      { transform: translateY(-120px) translateX(30px); opacity: 0; }
      }

      @keyframes grid-move {
        0%   { transform: translateY(0); }
        100% { transform: translateY(40px); }
      }

      @keyframes pulse-ring {
        0%   { transform: scale(0.8); opacity: 0.6; }
        100% { transform: scale(1.8); opacity: 0; }
      }

      @keyframes shimmer-line {
        0%   { opacity: 0; transform: scaleX(0); }
        50%  { opacity: 1; transform: scaleX(1); }
        100% { opacity: 0; transform: scaleX(0); }
      }

      @keyframes logo-glow {
        0%, 100% { filter: drop-shadow(0 0 12px #3b82f6) drop-shadow(0 0 24px #1d4ed888); }
        50%       { filter: drop-shadow(0 0 20px #60a5fa) drop-shadow(0 0 40px #3b82f655); }
      }

      .login-input-wrap {
        position: relative;
        transition: all 0.2s ease;
      }
      .login-input-wrap::after {
        content: '';
        position: absolute;
        bottom: 0; left: 50%; right: 50%;
        height: 1px;
        background: #3b82f6;
        transition: left 0.3s ease, right 0.3s ease;
        border-radius: 0 0 8px 8px;
      }
      .login-input-wrap:focus-within::after {
        left: 0; right: 0;
      }

      .login-btn {
        position: relative;
        overflow: hidden;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .login-btn::before {
        content: '';
        position: absolute;
        top: 0; left: -100%;
        width: 100%; height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
        transition: left 0.4s ease;
      }
      .login-btn:hover::before { left: 100%; }
      .login-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 0 40px rgba(59,130,246,0.6), 0 8px 24px rgba(0,0,0,0.4) !important;
      }
      .login-btn:active { transform: translateY(0px) scale(0.99); }

      .particle {
        position: absolute;
        width: 3px; height: 3px;
        border-radius: 50%;
        background: #3b82f6;
        animation: float-particle linear infinite;
      }

      .logo-img { animation: logo-glow 3s ease-in-out infinite; }

      .forgot-link {
        background: none; border: none; cursor: pointer;
        color: #3b82f6; fontSize: 13px;
        font-family: 'Inter', sans-serif;
        transition: color 0.15s;
        padding: 0;
        text-decoration: none;
      }
      .forgot-link:hover { color: #60a5fa; }
    `;
    document.head.appendChild(s);
  }
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail]       = useState("admin@civishield.io");
  const [password, setPassword] = useState("SuperSecret123");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading]   = useState(false);
  const [focusEmail, setFocusEmail] = useState(false);
  const [focusPass, setFocusPass]   = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const ok = await login(email, password);
      if (ok) {
        navigate("/");
      } else {
        alert("Invalid login");
      }
    } catch {
      alert("Invalid login");
    } finally {
      setLoading(false);
    }
  }

  const particles = [
    { left: "15%", delay: "0s",   dur: "6s",   color: "#3b82f6" },
    { left: "30%", delay: "1.5s", dur: "8s",   color: "#06b6d4" },
    { left: "50%", delay: "0.8s", dur: "7s",   color: "#6366f1" },
    { left: "70%", delay: "2.2s", dur: "9s",   color: "#3b82f6" },
    { left: "85%", delay: "1s",   dur: "6.5s", color: "#22c55e" },
    { left: "45%", delay: "3s",   dur: "8.5s", color: "#06b6d4" },
    { left: "22%", delay: "4s",   dur: "7.5s", color: "#6366f1" },
    { left: "65%", delay: "0.3s", dur: "6s",   color: "#f59e0b" },
  ];

  return (
    <div
      className="login-root min-h-screen flex items-center justify-center overflow-hidden"
      style={{
        background: "radial-gradient(ellipse at 30% 20%, #0f1f3d 0%, #050d1a 40%, #020610 100%)",
        position: "relative",
      }}
    >

      {/* Background grid */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 0,
        backgroundImage: `
          linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        animation: "grid-move 6s linear infinite",
      }}/>

      {/* Radial glows */}
      <div style={{
        position: "absolute", top: "-10%", left: "20%",
        width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)",
        zIndex: 0,
      }}/>
      <div style={{
        position: "absolute", bottom: "5%", right: "15%",
        width: 400, height: 400, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)",
        zIndex: 0,
      }}/>

      {/* Floating particles */}
      {particles.map((p, i) => (
        <div key={i} className="particle" style={{
          left: p.left, bottom: "-10px",
          background: p.color,
          animationDelay: p.delay,
          animationDuration: p.dur,
          zIndex: 1,
          boxShadow: `0 0 6px ${p.color}`,
        }}/>
      ))}

      {/* ── Main Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: "relative", zIndex: 10,
          width: "100%", maxWidth: 420,
          margin: "0 16px",
        }}
      >
        {/* Card glow border */}
        <div style={{
          position: "absolute", inset: -1, borderRadius: 22,
          background: "linear-gradient(135deg, rgba(59,130,246,0.3), rgba(99,102,241,0.15), rgba(6,182,212,0.2))",
          zIndex: -1,
        }}/>

        <div style={{
          background: "linear-gradient(160deg, #0d1424 0%, #080f1c 50%, #050a14 100%)",
          borderRadius: 20,
          padding: "36px 32px 28px",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}>

          {/* Top accent line */}
          <div style={{
            position: "absolute", top: 0, left: "20%", right: "20%", height: 1,
            background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.8), transparent)",
            borderRadius: "0 0 4px 4px",
          }}/>

          {/* ── Logo ── */}
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div style={{ position: "relative", display: "inline-block", marginBottom: 16 }}>
              {[1, 2].map(i => (
                <div key={i} style={{
                  position: "absolute",
                  top: "50%", left: "50%",
                  transform: "translate(-50%,-50%)",
                  width: 64, height: 64, borderRadius: "50%",
                  border: "1px solid rgba(59,130,246,0.3)",
                  animation: `pulse-ring 2.5s ease-out ${i * 0.8}s infinite`,
                }}/>
              ))}
              <img
                src="/logo.png"
                className="logo-img"
                style={{ width: 56, height: 56, position: "relative", zIndex: 1 }}
                alt="logo"
              />
            </div>

            <h1 style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 26, fontWeight: 700,
              color: "#f1f5f9", margin: "0 0 6px",
              letterSpacing: "0.25em",
              textShadow: "0 0 20px rgba(59,130,246,0.4)",
            }}>
              CIVI-SHIELD
            </h1>
            <p style={{ color: "#475569", fontSize: 13, margin: 0 }}>
              Gas & Water Pipeline Monitoring
            </p>

            {/* Shimmer divider */}
            <div style={{
              height: 1, margin: "18px 0 0",
              background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.4), rgba(6,182,212,0.3), transparent)",
              animation: "shimmer-line 4s ease-in-out infinite",
              transformOrigin: "center",
            }}/>
          </div>

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Email */}
            <div
              className="login-input-wrap"
              style={{
                display: "flex", alignItems: "center", gap: 12,
                background: focusEmail ? "rgba(59,130,246,0.06)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${focusEmail ? "rgba(59,130,246,0.4)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: 12, padding: "13px 16px",
                transition: "all 0.2s ease",
              }}
            >
              <Mail size={16} color={focusEmail ? "#3b82f6" : "#334155"} style={{ flexShrink: 0 }}/>
              <input
                type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                onFocus={() => setFocusEmail(true)}
                onBlur={() => setFocusEmail(false)}
                placeholder="Email address"
                style={{
                  background: "transparent", border: "none", outline: "none",
                  width: "100%", color: "#e2e8f0", fontSize: 14,
                  fontFamily: "'Inter', sans-serif",
                }}
              />
            </div>

            {/* Password */}
            <div
              className="login-input-wrap"
              style={{
                display: "flex", alignItems: "center", gap: 12,
                background: focusPass ? "rgba(59,130,246,0.06)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${focusPass ? "rgba(59,130,246,0.4)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: 12, padding: "13px 16px",
                transition: "all 0.2s ease",
              }}
            >
              <Lock size={16} color={focusPass ? "#3b82f6" : "#334155"} style={{ flexShrink: 0 }}/>
              <input
                type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                onFocus={() => setFocusPass(true)}
                onBlur={() => setFocusPass(false)}
                placeholder="Password"
                style={{
                  background: "transparent", border: "none", outline: "none",
                  width: "100%", color: "#e2e8f0", fontSize: 14,
                  fontFamily: "'Inter', sans-serif",
                }}
              />
            </div>

            {/* Remember + Forgot */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <div
                  onClick={() => setRemember(!remember)}
                  style={{
                    width: 18, height: 18, borderRadius: 5,
                    background: remember ? "rgba(59,130,246,0.9)" : "transparent",
                    border: `1.5px solid ${remember ? "#3b82f6" : "rgba(255,255,255,0.15)"}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", transition: "all 0.2s",
                    flexShrink: 0,
                  }}
                >
                  {remember && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <span style={{ color: "#64748b", fontSize: 13 }}>Remember me</span>
              </label>

              {/* ── CONNECTED: navigate to /forgot-password ── */}
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="forgot-link"
                style={{ fontSize: 13 }}
              >
                Forgot password?
              </button>
            </div>

            {/* Login button */}
            <button
              type="submit"
              className="login-btn"
              disabled={loading}
              style={{
                width: "100%", padding: "14px",
                borderRadius: 12, border: "none", cursor: "pointer",
                background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #4f46e5 100%)",
                boxShadow: "0 0 24px rgba(37,99,235,0.5), 0 4px 16px rgba(0,0,0,0.3)",
                color: "#fff", fontSize: 14, fontWeight: 700,
                fontFamily: "'Inter', sans-serif",
                letterSpacing: "0.08em",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: 16, height: 16, borderRadius: "50%",
                    border: "2px solid rgba(255,255,255,0.3)",
                    borderTopColor: "#fff",
                    animation: "spin 0.7s linear infinite",
                  }}/>
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={16}/>
                </>
              )}
            </button>

            {/* Register */}
            <p style={{ textAlign: "center", color: "#334155", fontSize: 13, margin: 0 }}>
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/register")}
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  color: "#3b82f6", fontWeight: 600, fontSize: 13,
                  fontFamily: "'Inter', sans-serif",
                  transition: "color 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget.style.color = "#60a5fa")}
                onMouseLeave={e => (e.currentTarget.style.color = "#3b82f6")}
              >
                Register
              </button>
            </p>

          </form>
        </div>
      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
