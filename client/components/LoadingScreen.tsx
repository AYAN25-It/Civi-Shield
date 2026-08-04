import { motion } from "framer-motion";

// Inject styles
if (typeof document !== "undefined") {
  const id = "loading-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `

      @keyframes ls-grid { 0% { transform: translateY(0); } 100% { transform: translateY(40px); } }

      @keyframes ls-orbit {
        0%   { transform: rotate(0deg) translateX(54px) rotate(0deg); }
        100% { transform: rotate(360deg) translateX(54px) rotate(-360deg); }
      }
      @keyframes ls-orbit2 {
        0%   { transform: rotate(120deg) translateX(54px) rotate(-120deg); }
        100% { transform: rotate(480deg) translateX(54px) rotate(-480deg); }
      }
      @keyframes ls-orbit3 {
        0%   { transform: rotate(240deg) translateX(54px) rotate(-240deg); }
        100% { transform: rotate(600deg) translateX(54px) rotate(-600deg); }
      }

      @keyframes ls-ring-pulse {
        0%, 100% { opacity: 0.15; transform: scale(1); }
        50%       { opacity: 0.35; transform: scale(1.04); }
      }

      @keyframes ls-bar-shimmer {
        0%   { background-position: -200% center; }
        100% { background-position: 200% center; }
      }

      @keyframes ls-text-blink {
        0%, 100% { opacity: 1; }
        50%       { opacity: 0.4; }
      }

      @keyframes ls-dot {
        0%, 80%, 100% { transform: scale(0.6); opacity: 0.3; }
        40%            { transform: scale(1);   opacity: 1; }
      }

      @keyframes ls-scan {
        0%   { top: 0%; opacity: 0.6; }
        100% { top: 100%; opacity: 0; }
      }

      @keyframes ls-particle {
        0%   { transform: translateY(0) scale(1); opacity: 0; }
        10%  { opacity: 1; }
        90%  { opacity: 0.6; }
        100% { transform: translateY(-140px) scale(0.3); opacity: 0; }
      }

      .ls-shimmer-bar {
        background: linear-gradient(90deg,
          #1d4ed8 0%, #3b82f6 25%, #06b6d4 50%, #3b82f6 75%, #1d4ed8 100%
        );
        background-size: 200% auto;
        animation: ls-bar-shimmer 1.8s linear infinite;
      }
    `;
    document.head.appendChild(s);
  }
}

const PARTICLES = [
  { left: "12%", delay: "0s",   dur: "3.2s", color: "#3b82f6" },
  { left: "28%", delay: "0.6s", dur: "4s",   color: "#06b6d4" },
  { left: "48%", delay: "1.1s", dur: "3.6s", color: "#6366f1" },
  { left: "66%", delay: "0.3s", dur: "4.2s", color: "#3b82f6" },
  { left: "82%", delay: "1.5s", dur: "3.8s", color: "#22c55e" },
];

export default function LoadingScreen() {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      background: "radial-gradient(ellipse at 40% 30%, #0b1a36 0%, #050d1c 45%, #020610 100%)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      overflow: "hidden",
    }}>

      {/* Grid */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `
          linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        animation: "ls-grid 5s linear infinite",
      }}/>

      {/* Radial glow */}
      <div style={{
        position: "absolute", top: "10%", left: "30%",
        width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 65%)",
      }}/>

      {/* Scanline */}
      <div style={{
        position: "absolute", left: 0, right: 0, height: 3,
        background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.4), rgba(6,182,212,0.3), transparent)",
        animation: "ls-scan 2.2s linear infinite",
      }}/>

      {/* Particles */}
      {PARTICLES.map((p, i) => (
        <div key={i} style={{
          position: "absolute", bottom: "15%", left: p.left,
          width: 3, height: 3, borderRadius: "50%",
          background: p.color, boxShadow: `0 0 6px ${p.color}`,
          animation: `ls-particle ${p.dur} ease-out ${p.delay} infinite`,
        }}/>
      ))}

      {/* ── Logo area ── */}
      <div style={{ position: "relative", zIndex: 5, display: "flex", flexDirection: "column", alignItems: "center" }}>

        {/* Outer ring */}
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: 160, height: 160, borderRadius: "50%",
          border: "1px solid rgba(59,130,246,0.15)",
          animation: "ls-ring-pulse 2s ease-in-out infinite",
        }}/>
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: 128, height: 128, borderRadius: "50%",
          border: "1px solid rgba(59,130,246,0.1)",
          animation: "ls-ring-pulse 2s ease-in-out 0.4s infinite",
        }}/>

        {/* Orbiting dots */}
        {[
          { anim: "ls-orbit",  dur: "2.4s", color: "#3b82f6" },
          { anim: "ls-orbit2", dur: "2.4s", color: "#06b6d4" },
          { anim: "ls-orbit3", dur: "2.4s", color: "#6366f1" },
        ].map(({ anim, dur, color }, i) => (
          <div key={i} style={{
            position: "absolute", top: "50%", left: "50%",
            width: 8, height: 8, marginTop: -4, marginLeft: -4,
            borderRadius: "50%",
            background: color,
            boxShadow: `0 0 10px ${color}, 0 0 4px ${color}`,
            animation: `${anim} ${dur} linear infinite`,
          }}/>
        ))}

        {/* Logo */}
        <motion.img
          src="/logo.png"
          alt="CIVI-SHIELD"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          style={{
            width: 80, height: 80,
            position: "relative", zIndex: 1,
            filter: "drop-shadow(0 0 14px rgba(37,99,235,0.7)) drop-shadow(0 0 32px rgba(37,99,235,0.3))",
            marginBottom: 32,
          }}
        />

        {/* Title */}
        <h1 style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: 22, fontWeight: 600, color: "#f1f5f9",
          letterSpacing: "0.28em", margin: "0 0 6px",
          textShadow: "0 0 20px rgba(59,130,246,0.4)",
        }}>
          CIVI-SHIELD
        </h1>

        {/* Animated status text */}
        <motion.p
          animate={{ opacity: [1, 0.35, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          style={{
            fontFamily: "'Orbitron', sans-serif",
            color: "#1e3a5f", fontSize: 10,
            letterSpacing: "0.18em", margin: "0 0 28px",
            textTransform: "uppercase",
          }}
        >
          Initializing System...
        </motion.p>

        {/* Progress bar */}
        <div style={{ width: 240 }}>
          <div style={{
            height: 3, borderRadius: 4,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.04)",
            overflow: "hidden", marginBottom: 10,
          }}>
            <motion.div
              className="ls-shimmer-bar"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              style={{ height: "100%", borderRadius: 4, boxShadow: "0 0 8px rgba(59,130,246,0.6)" }}
            />
          </div>

          {/* Loading dots */}
          <div style={{ display: "flex", justifyContent: "center", gap: 6 }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: 5, height: 5, borderRadius: "50%",
                background: "#3b82f6",
                boxShadow: "0 0 6px #3b82f6",
                animation: `ls-dot 1.2s ease-in-out ${i * 0.2}s infinite`,
              }}/>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
