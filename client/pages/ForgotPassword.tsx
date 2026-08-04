import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, ArrowLeft, ArrowRight, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { authApi } from "@/services/api";

// Inject styles
if (typeof document !== "undefined") {
  const id = "forgotpw-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `

      .fp-root * { font-family: 'Inter', sans-serif; box-sizing: border-box; }

      @keyframes fp-grid  { 0% { transform: translateY(0); } 100% { transform: translateY(40px); } }
      @keyframes fp-scan  { 0% { top: -4px; opacity:0.6; } 100% { top: 100%; opacity:0; } }

      @keyframes fp-particle {
        0%  { transform: translateY(0) scale(1); opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 0.7; }
        100%{ transform: translateY(-140px) scale(0.3); opacity: 0; }
      }

      @keyframes fp-ring {
        0%   { transform: translate(-50%,-50%) scale(0.7); opacity: 0.5; }
        100% { transform: translate(-50%,-50%) scale(2);   opacity: 0; }
      }

      @keyframes fp-success-pop {
        0%   { transform: scale(0.5); opacity: 0; }
        60%  { transform: scale(1.15); }
        100% { transform: scale(1); opacity: 1; }
      }

      @keyframes fp-shimmer {
        0%   { background-position: -300% center; }
        100% { background-position: 300% center; }
      }

      .fp-input-wrap { transition: all 0.2s ease; }
      .fp-input-wrap::after {
        content: '';
        position: absolute; bottom: 0; left: 50%; right: 50%;
        height: 1px; background: #3b82f6;
        transition: left 0.3s ease, right 0.3s ease;
        border-radius: 0 0 8px 8px;
      }
      .fp-input-wrap:focus-within::after { left: 0; right: 0; }

      .fp-btn {
        position: relative; overflow: hidden;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .fp-btn::before {
        content: '';
        position: absolute; top: 0; left: -100%;
        width: 100%; height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
        transition: left 0.4s ease;
      }
      .fp-btn:hover::before { left: 100%; }
      .fp-btn:hover { transform: translateY(-1px); box-shadow: 0 0 36px rgba(59,130,246,0.55), 0 8px 24px rgba(0,0,0,0.4) !important; }
      .fp-btn:active { transform: scale(0.99); }

      .fp-back-btn {
        background: none; border: none; cursor: pointer;
        color: #475569; font-size: 13px;
        font-family: 'Inter', sans-serif;
        display: flex; align-items: center; justify-content: center; gap: 6px;
        padding: 6px 0;
        transition: color 0.15s ease;
        width: 100%;
      }
      .fp-back-btn:hover { color: #94a3b8; }

      .fp-success-icon { animation: fp-success-pop 0.5s cubic-bezier(0.22,1,0.36,1) both; }
    `;
    document.head.appendChild(s);
  }
}

const PARTICLES = [
  { left: "8%",  delay: "0s",   dur: "3.5s", color: "#3b82f6" },
  { left: "22%", delay: "0.7s", dur: "4.1s", color: "#06b6d4" },
  { left: "42%", delay: "1.2s", dur: "3.8s", color: "#6366f1" },
  { left: "63%", delay: "0.4s", dur: "4.4s", color: "#3b82f6" },
  { left: "80%", delay: "1.6s", dur: "3.6s", color: "#22c55e" },
  { left: "91%", delay: "0.9s", dur: "4s",   color: "#06b6d4" },
];

export default function ForgotPassword() {
  const navigate  = useNavigate();
  const [email, setEmail]     = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);
  const [focused, setFocused] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch (error) {
      console.error("Password reset request failed", error);
      alert(error instanceof Error ? error.message : "Could not send reset link");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fp-root"
      style={{
        minHeight: "100vh",
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "radial-gradient(ellipse at 40% 30%, #0b1a36 0%, #050d1c 45%, #020610 100%)",
        position: "relative", overflow: "hidden",
      }}
    >

      {/* Grid */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `
          linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        animation: "fp-grid 6s linear infinite",
      }}/>

      {/* Glows */}
      <div style={{
        position: "absolute", top: "-5%", left: "20%",
        width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 65%)",
      }}/>
      <div style={{
        position: "absolute", bottom: "5%", right: "15%",
        width: 350, height: 350, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 65%)",
      }}/>

      {/* Scanline */}
      <div style={{
        position: "absolute", left: 0, right: 0, height: 3,
        background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.35), rgba(6,182,212,0.25), transparent)",
        animation: "fp-scan 3s linear infinite",
      }}/>

      {/* Particles */}
      {PARTICLES.map((p, i) => (
        <div key={i} style={{
          position: "absolute", bottom: "8%", left: p.left,
          width: 3, height: 3, borderRadius: "50%",
          background: p.color, boxShadow: `0 0 6px ${p.color}`,
          animation: `fp-particle ${p.dur} ease-out ${p.delay} infinite`,
        }}/>
      ))}

      {/* ── Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 400, margin: "0 16px" }}
      >
        {/* Glow border */}
        <div style={{
          position: "absolute", inset: -1, borderRadius: 22,
          background: "linear-gradient(135deg, rgba(59,130,246,0.28), rgba(99,102,241,0.14), rgba(6,182,212,0.18))",
          zIndex: -1,
        }}/>

        <div style={{
          background: "linear-gradient(160deg, #0d1424 0%, #080f1c 50%, #050a14 100%)",
          borderRadius: 20, padding: "36px 32px 32px",
          border: "1px solid rgba(255,255,255,0.06)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.04)",
        }}>

          {/* Top accent */}
          <div style={{
            position: "absolute", top: 0, left: "20%", right: "20%", height: 1,
            background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.7), transparent)",
          }}/>

          {!sent ? (
            <>
              {/* Header */}
              <div style={{ textAlign: "center", marginBottom: 28 }}>
                <div style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                  {[1, 2].map(i => (
                    <div key={i} style={{
                      position: "absolute",
                      top: "50%", left: "50%",
                      width: 64, height: 64, borderRadius: "50%",
                      border: "1px solid rgba(59,130,246,0.25)",
                      animation: `fp-ring 2.8s ease-out ${i * 0.9}s infinite`,
                    }}/>
                  ))}
                  <div style={{
                    width: 52, height: 52, borderRadius: 14,
                    background: "rgba(59,130,246,0.1)",
                    border: "1px solid rgba(59,130,246,0.25)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    position: "relative", zIndex: 1,
                    boxShadow: "0 0 20px rgba(59,130,246,0.2)",
                  }}>
                    <Mail size={22} color="#3b82f6"/>
                  </div>
                </div>

                <h1 style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: 20, fontWeight: 700, color: "#f1f5f9",
                  letterSpacing: "0.12em", margin: "0 0 8px",
                  textShadow: "0 0 16px rgba(59,130,246,0.3)",
                }}>
                  FORGOT PASSWORD
                </h1>
                <p style={{ color: "#475569", fontSize: 13, margin: 0, lineHeight: 1.6 }}>
                  Enter your email and we'll send you a reset link
                </p>

                <div style={{
                  height: 1, margin: "18px 0 0",
                  background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.3), transparent)",
                }}/>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                <div
                  className="fp-input-wrap"
                  style={{
                    display: "flex", alignItems: "center", gap: 12, position: "relative",
                    background: focused ? "rgba(59,130,246,0.06)" : "rgba(255,255,255,0.03)",
                    border: `1px solid ${focused ? "rgba(59,130,246,0.4)" : "rgba(255,255,255,0.08)"}`,
                    borderRadius: 12, padding: "13px 16px",
                    transition: "all 0.2s ease",
                  }}
                >
                  <Mail size={16} color={focused ? "#3b82f6" : "#334155"} style={{ flexShrink: 0 }}/>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder="Enter your email address"
                    required
                    style={{
                      background: "transparent", border: "none", outline: "none",
                      width: "100%", color: "#e2e8f0", fontSize: 14,
                      fontFamily: "'Inter', sans-serif",
                    }}
                  />
                </div>

                <button
                  type="submit"
                  className="fp-btn"
                  disabled={loading || !email}
                  style={{
                    width: "100%", padding: "14px",
                    borderRadius: 12, border: "none", cursor: email ? "pointer" : "not-allowed",
                    background: email
                      ? "linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #4f46e5 100%)"
                      : "rgba(255,255,255,0.05)",
                    boxShadow: email ? "0 0 24px rgba(37,99,235,0.45), 0 4px 16px rgba(0,0,0,0.3)" : "none",
                    color: email ? "#fff" : "#334155",
                    fontSize: 14, fontWeight: 700,
                    fontFamily: "'Inter', sans-serif",
                    letterSpacing: "0.06em",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    transition: "all 0.2s ease",
                    opacity: loading ? 0.8 : 1,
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
                      Sending...
                    </>
                  ) : (
                    <>Send Reset Link <ArrowRight size={16}/></>
                  )}
                </button>

                {/* ── CONNECTED: back to /login ── */}
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="fp-back-btn"
                >
                  <ArrowLeft size={14}/> Back to Login
                </button>

              </form>
            </>
          ) : (
            /* ── Success state ── */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              style={{ textAlign: "center", padding: "8px 0" }}
            >
              <div className="fp-success-icon" style={{
                width: 64, height: 64, borderRadius: "50%",
                background: "rgba(34,197,94,0.12)",
                border: "1px solid rgba(34,197,94,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 20px",
                boxShadow: "0 0 24px rgba(34,197,94,0.2)",
              }}>
                <CheckCircle size={28} color="#22c55e"/>
              </div>

              <h2 style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 17, fontWeight: 700, color: "#f1f5f9",
                letterSpacing: "0.1em", margin: "0 0 10px",
              }}>
                CHECK YOUR EMAIL
              </h2>

              <p style={{ color: "#475569", fontSize: 13, margin: "0 0 6px", lineHeight: 1.7 }}>
                We sent a reset link to
              </p>
              <p style={{
                color: "#3b82f6", fontSize: 14, fontWeight: 600,
                margin: "0 0 24px",
                background: "linear-gradient(90deg, #3b82f6, #06b6d4)",
                backgroundSize: "200% auto",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                animation: "fp-shimmer 3s linear infinite",
              }}>
                {email}
              </p>

              <div style={{
                height: 1, margin: "0 0 22px",
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)",
              }}/>

              <p style={{ color: "#334155", fontSize: 12, margin: "0 0 20px" }}>
                Didn't receive it? Check spam or{" "}
                <button
                  onClick={() => setSent(false)}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    color: "#3b82f6", fontWeight: 600, fontSize: 12,
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  try again
                </button>
              </p>

              {/* ── CONNECTED: back to /login from success state too ── */}
              <button
                onClick={() => navigate("/login")}
                className="fp-btn"
                style={{
                  width: "100%", padding: "13px",
                  borderRadius: 12, border: "none", cursor: "pointer",
                  background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #4f46e5 100%)",
                  boxShadow: "0 0 24px rgba(37,99,235,0.45)",
                  color: "#fff", fontSize: 14, fontWeight: 700,
                  fontFamily: "'Inter', sans-serif", letterSpacing: "0.06em",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                }}
              >
                <ArrowLeft size={15}/> Back to Login
              </button>
            </motion.div>
          )}

        </div>
      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
