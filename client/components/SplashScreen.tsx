import { motion } from "framer-motion";
import { useEffect, useState } from "react";

// Inject styles
if (typeof document !== "undefined") {
  const id = "splash-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `

      @keyframes splash-grid-move {
        0%   { transform: translateY(0); }
        100% { transform: translateY(40px); }
      }

      @keyframes splash-particle {
        0%         { transform: translateY(0) translateX(0) scale(1); opacity: 0; }
        10%        { opacity: 1; }
        90%        { opacity: 0.8; }
        100%       { transform: translateY(-160px) translateX(var(--dx)) scale(0.4); opacity: 0; }
      }

      @keyframes splash-ring {
        0%   { transform: translate(-50%, -50%) scale(0.6); opacity: 0.6; }
        100% { transform: translate(-50%, -50%) scale(2.2); opacity: 0; }
      }

      @keyframes splash-bar-fill {
        0%   { width: 0%; }
        100% { width: 100%; }
      }

      @keyframes splash-shimmer {
        0%   { background-position: -300% center; }
        100% { background-position: 300% center; }
      }

      @keyframes splash-flicker {
        0%, 92%, 96%, 100% { opacity: 1; }
        93% { opacity: 0.6; }
        95% { opacity: 0.3; }
      }

      @keyframes splash-scan {
        0%   { top: -4px; }
        100% { top: 100%; }
      }

      .splash-title {
        font-family: 'Orbitron', sans-serif;
        animation: splash-flicker 3s ease-in-out infinite;
      }

      .splash-shimmer-text {
        background: linear-gradient(
          90deg,
          #94a3b8 0%,
          #f1f5f9 30%,
          #94a3b8 50%,
          #f1f5f9 80%,
          #94a3b8 100%
        );
        background-size: 300% auto;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        animation: splash-shimmer 3s linear infinite;
        animation-delay: 0.8s;
      }
    `;
    document.head.appendChild(s);
  }
}

// Particle data
const PARTICLES = [
  { left: "10%", dx: "-20px", delay: "0.2s",  dur: "3.5s", color: "#3b82f6", size: 3 },
  { left: "20%", dx: "15px",  delay: "0.8s",  dur: "4s",   color: "#06b6d4", size: 2 },
  { left: "35%", dx: "-10px", delay: "0.1s",  dur: "3.2s", color: "#6366f1", size: 3 },
  { left: "50%", dx: "25px",  delay: "1.1s",  dur: "4.5s", color: "#3b82f6", size: 2 },
  { left: "62%", dx: "-18px", delay: "0.5s",  dur: "3.8s", color: "#22c55e", size: 2 },
  { left: "75%", dx: "12px",  delay: "0.9s",  dur: "4.2s", color: "#06b6d4", size: 3 },
  { left: "85%", dx: "-22px", delay: "0.3s",  dur: "3.6s", color: "#6366f1", size: 2 },
  { left: "92%", dx: "8px",   delay: "1.4s",  dur: "3.9s", color: "#3b82f6", size: 2 },
  { left: "28%", dx: "20px",  delay: "1.8s",  dur: "4.1s", color: "#f59e0b", size: 2 },
  { left: "55%", dx: "-12px", delay: "2.1s",  dur: "3.4s", color: "#22c55e", size: 3 },
];

function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(onFinish, 2800);
    // Animate progress bar
    const start = performance.now();
    const duration = 2400;
    const tick = (now: number) => {
      const pct = Math.min((now - start) / duration, 1);
      setProgress(Math.round(pct * 100));
      if (pct < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <motion.div
      style={{
        position: "fixed", inset: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 9999,
        background: "radial-gradient(ellipse at 40% 30%, #0b1a36 0%, #050d1c 45%, #020610 100%)",
        overflow: "hidden",
        willChange: "opacity",
      }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.7 } }}
    >

      {/* Animated grid */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `
          linear-gradient(rgba(59,130,246,0.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(59,130,246,0.05) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        animation: "splash-grid-move 4s linear infinite",
      }}/>

      {/* Radial glows */}
      <div style={{
        position: "absolute", top: "-5%", left: "25%",
        width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(37,99,235,0.14) 0%, transparent 65%)",
      }}/>
      <div style={{
        position: "absolute", bottom: "0%", right: "20%",
        width: 400, height: 400, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 65%)",
      }}/>

      {/* Scanline sweep */}
      <div style={{
        position: "absolute", left: 0, right: 0, height: 4,
        background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.4), rgba(6,182,212,0.3), transparent)",
        animation: "splash-scan 2.5s linear infinite",
        zIndex: 2,
      }}/>

      {/* Floating particles */}
      {PARTICLES.map((p, i) => (
        <div key={i} style={{
          position: "absolute", bottom: "10%", left: p.left,
          width: p.size, height: p.size, borderRadius: "50%",
          background: p.color,
          boxShadow: `0 0 6px ${p.color}`,
          // @ts-ignore
          "--dx": p.dx,
          animation: `splash-particle ${p.dur} ease-out ${p.delay} infinite`,
        } as React.CSSProperties}/>
      ))}

      {/* ── Main content ── */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 5 }}>

        {/* Logo container */}
        <motion.div
          initial={{ scale: 0.4, y: 50, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: "relative", marginBottom: 28 }}
        >
          {/* Pulse rings */}
          {[1, 2, 3].map(i => (
            <div key={i} style={{
              position: "absolute",
              top: "50%", left: "50%",
              width: 112, height: 112,
              borderRadius: "50%",
              border: `1px solid rgba(59,130,246,${0.4 - i * 0.1})`,
              animation: `splash-ring 2.4s ease-out ${i * 0.6}s infinite`,
            }}/>
          ))}

          {/* Logo glow bg */}
          <div style={{
            position: "absolute", top: "50%", left: "50%",
            transform: "translate(-50%,-50%)",
            width: 120, height: 120, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(37,99,235,0.25) 0%, transparent 70%)",
          }}/>

          <img
            src="/logo.png"
            alt="CIVI-SHIELD"
            style={{
              width: 96, height: 96, position: "relative", zIndex: 1,
              filter: "drop-shadow(0 0 16px rgba(37,99,235,0.7)) drop-shadow(0 0 40px rgba(37,99,235,0.3))",
            }}
          />
        </motion.div>

        {/* Title */}
        <motion.h1
          className="splash-title splash-shimmer-text"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.6, ease: "easeOut" }}
          style={{
            fontSize: 36, fontWeight: 700, margin: "0 0 8px",
            letterSpacing: "0.3em",
          }}
        >
          CIVI-SHIELD
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          style={{
            color: "#334155", fontSize: 12, letterSpacing: "0.2em",
            textTransform: "uppercase", margin: "0 0 36px",
            fontFamily: "'Orbitron', sans-serif",
          }}
        >
          Pipeline Monitoring System
        </motion.p>

        {/* Progress bar */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0.8 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 1, duration: 0.4 }}
          style={{ width: 260 }}
        >
          {/* Track */}
          <div style={{
            height: 3, borderRadius: 4,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.04)",
            overflow: "hidden", marginBottom: 10,
          }}>
            {/* Fill */}
            <div style={{
              height: "100%", borderRadius: 4,
              width: `${progress}%`,
              background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #06b6d4)",
              boxShadow: "0 0 10px rgba(59,130,246,0.6)",
              transition: "width 0.1s linear",
            }}/>
          </div>

          {/* Percent + status */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{
              color: "#1e3a5f", fontSize: 11,
              fontFamily: "'Orbitron', sans-serif", letterSpacing: "0.1em",
            }}>
              {progress < 40 ? "INITIALIZING..." : progress < 80 ? "LOADING MODULES..." : "READY"}
            </span>
            <span style={{
              color: "#3b82f6", fontSize: 12, fontWeight: 700,
              fontFamily: "'Orbitron', sans-serif",
            }}>
              {progress}%
            </span>
          </div>
        </motion.div>

      </div>

    </motion.div>
  );
}

export default SplashScreen;
