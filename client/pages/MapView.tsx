import { useState, useEffect } from "react";
import { MapContainer, CircleMarker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import Layout from "@/components/Layout";
import { X, AlertCircle, Droplet, Wind, MapPin, Clock, Activity, Thermometer, Zap, Maximize2, Minimize2 } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { apiService } from "@/services/api";
import { Node as ApiNode } from "@/services/types";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

if (typeof document !== "undefined") {
  const id = "mapview-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `

      .mapview-root * { font-family: 'Inter', sans-serif; box-sizing: border-box; }



      /* ── Leaflet attribution ── */
      .leaflet-control-attribution {
        background: rgba(17,24,39,0.82) !important;
        color: #475569 !important;
        border-radius: 6px 0 0 0 !important;
        font-size: 10px !important;
        padding: 3px 8px !important;
      }
      .leaflet-control-attribution a { color: #6366f1 !important; }

      /* ── Zoom control — plain white squares, no pill ── */
      .leaflet-control-zoom {
        border: 1px solid rgba(0,0,0,0.15) !important;
        border-radius: 8px !important;
        overflow: hidden !important;
        box-shadow: 0 2px 8px rgba(0,0,0,0.18) !important;
        margin-top: 10px !important;
        margin-left: 10px !important;
      }
      .leaflet-control-zoom a {
        background: #ffffff !important;
        color: #334155 !important;
        border: none !important;
        border-bottom: 1px solid rgba(0,0,0,0.1) !important;
        width: 30px !important;
        height: 30px !important;
        line-height: 30px !important;
        font-size: 17px !important;
        font-weight: 400 !important;
        display: block !important;
        text-align: center !important;
        transition: background 0.15s !important;
        border-radius: 0 !important;
      }
      .leaflet-control-zoom a:last-child { border-bottom: none !important; }
      .leaflet-control-zoom a:hover {
        background: #f1f5f9 !important;
        color: #0f172a !important;
      }

      /* ── Panel slide-in ── */
      @keyframes panel-in {
        from { opacity: 0; transform: translateX(16px); }
        to   { opacity: 1; transform: translateX(0); }
      }
      .node-panel { animation: panel-in 0.25s cubic-bezier(0.22,1,0.36,1) both; }

      /* ── Dot pulse — subtle, not cartoonish ── */
      @keyframes dot-pulse-red {
        0%, 100% { opacity: 1; }
        50%       { opacity: 0.55; }
      }
      @keyframes dot-pulse-amber {
        0%, 100% { opacity: 1; }
        50%       { opacity: 0.5; }
      }
      @keyframes dot-pulse-green {
        0%, 100% { opacity: 1; }
        50%       { opacity: 0.45; }
      }
      .dot-critical { animation: dot-pulse-red   1.4s ease-in-out infinite; }
      .dot-warning  { animation: dot-pulse-amber 2.0s ease-in-out infinite; }
      .dot-normal   { animation: dot-pulse-green 2.8s ease-in-out infinite; }

      /* ── Popup dark ── */
      .leaflet-popup-content-wrapper {
        background: #111827 !important;
        border: 1px solid rgba(255,255,255,0.08) !important;
        border-radius: 10px !important;
        box-shadow: 0 8px 24px rgba(0,0,0,0.5) !important;
        color: #f1f5f9 !important;
        padding: 0 !important;
      }
      .leaflet-popup-tip { background: #111827 !important; }
      .leaflet-popup-close-button { color: #64748b !important; font-size: 18px !important; top: 8px !important; right: 8px !important; }
      .leaflet-popup-close-button:hover { color: #f1f5f9 !important; }
      .leaflet-popup-content { margin: 0 !important; }

      /* ── Prevent any scroll bleed ── */
      .mapview-root { touch-action: none; }
      /* Kill ALL scrollbars on this page */
      body, html { overflow: hidden !important; scrollbar-width: none !important; }
      body::-webkit-scrollbar, html::-webkit-scrollbar { display: none !important; width: 0 !important; }
      .leaflet-container {
        outline: none !important;
        background-color: #e8eef5 !important;
        background-image:
          linear-gradient(rgba(71,85,105,0.14) 1px, transparent 1px),
          linear-gradient(90deg, rgba(71,85,105,0.14) 1px, transparent 1px),
          linear-gradient(135deg, transparent 48%, rgba(14,165,233,0.16) 49%, rgba(14,165,233,0.16) 51%, transparent 52%),
          radial-gradient(circle at 48% 48%, rgba(15,23,42,0.08), transparent 34%);
        background-size: 42px 42px, 42px 42px, 180px 180px, 100% 100%;
      }
      .leaflet-grab { cursor: grab !important; }
      .leaflet-dragging .leaflet-grab { cursor: grabbing !important; }

      /* ── Fullscreen map override ── */
      .map-fullscreen-wrap {
        position: fixed !important;
        inset: 0 !important;
        z-index: 9999 !important;
        border-radius: 0 !important;
      }
    `;
    document.head.appendChild(s);
  }
}

interface Node {
  id: string;
  name: string;
  zone: string;
  pipelineType: "Water" | "Gas";
  status: "normal" | "warning" | "critical";
  lat: number;
  lng: number;
  leakScore: number;
  lastUpdate: string;
  sensorValues: { pressure: number; temperature: number; vibration: number };
}

const fallbackCoordinates = [
  { lat: 22.5851, lng: 88.3468 },
  { lat: 22.5513, lng: 88.3512 },
  { lat: 22.5769, lng: 88.4318 },
  { lat: 22.5488, lng: 88.3904 },
  { lat: 22.5626, lng: 88.3510 },
  { lat: 22.5200, lng: 88.3950 },
  { lat: 22.4983, lng: 88.3720 },
  { lat: 22.6411, lng: 88.3751 },
];

const STATUS = {
  normal:   { color: "#22c55e", bg: "rgba(34,197,94,0.12)",   border: "rgba(34,197,94,0.3)",   label: "Normal"   },
  warning:  { color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.3)",  label: "Warning"  },
  critical: { color: "#ef4444", bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.3)",   label: "Critical" },
};

function getDotColor(leakScore: number) {
  if (leakScore >= 70) return "#ef4444";
  if (leakScore >= 30) return "#f59e0b";
  return "#22c55e";
}
function getDotRadius(leakScore: number) {
  if (leakScore >= 70) return 13;
  if (leakScore >= 30) return 11;
  return 9;
}
function getDotClass(leakScore: number) {
  if (leakScore >= 70) return "dot-critical";
  if (leakScore >= 30) return "dot-warning";
  return "dot-normal";
}

function mapApiNode(node: ApiNode, index: number): Node {
  const fallback = fallbackCoordinates[index % fallbackCoordinates.length];
  return {
    id: node.id,
    name: node.id,
    zone: node.zone,
    pipelineType: node.pipelineType,
    status: node.status === "critical" ? "critical" : node.status === "warning" ? "warning" : "normal",
    lat: node.lat || fallback.lat,
    lng: node.lng || fallback.lng,
    leakScore: node.leakScore || 0,
    lastUpdate: node.lastSeen,
    sensorValues: {
      pressure: node.sensorValues.pressure,
      temperature: node.sensorValues.temperature,
      vibration: node.sensorValues.vibration,
    },
  };
}

// Forces Leaflet to re-measure after fullscreen toggle
function MapResizer({ trigger }: { trigger: boolean }) {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 120);
  }, [trigger, map]);
  return null;
}

const MapView = () => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Lock body scroll completely while MapView is mounted
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      document.documentElement.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadMapNodes = async () => {
      try {
        const apiNodes = await apiService.getNodes();
        if (!cancelled) {
          setNodes(apiNodes.map(mapApiNode));
        }
      } catch (error) {
        console.error("Could not load map nodes", error);
      }
    };

    loadMapNodes();
    const onUpdate = () => loadMapNodes();
    window.addEventListener("civishield:data-updated", onUpdate);
    const interval = window.setInterval(onUpdate, 10000);

    return () => {
      cancelled = true;
      window.removeEventListener("civishield:data-updated", onUpdate);
      window.clearInterval(interval);
    };
  }, []);

  return (
    <Layout>
      {/*
        OUTER SHELL — always calc(100vh - 56px) so it never scrolls under navbar.
        When fullscreen, the map wrapper uses position:fixed overlay instead.
      */}
      <div
        className="mapview-root"
        style={{
          display: "flex",
          flexDirection: "column",
          height: "calc(100vh - 56px)",
          maxHeight: "calc(100vh - 56px)",
          overflow: "hidden",
          overscrollBehavior: "none",
          background: "#0d1117",
          userSelect: "none",
          position: "relative",
          flexShrink: 0,
        }}
      >
        {/* ── Header bar — flex-shrink:0 so it never scrolls under navbar ── */}
        {!isFullscreen && (
          <div style={{
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "7px 16px",
            background: "#111827",
            borderBottom: "1px solid rgba(255,255,255,0.07)",
            boxShadow: "0 2px 12px rgba(0,0,0,0.3)",
          }}>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 800, color: "#f1f5f9", margin: 0, letterSpacing: "-0.02em" }}>
                Map View
              </h1>
              <p style={{ color: "#475569", fontSize: 11, margin: "1px 0 0" }}>
                GIS-based city zones and IoT node monitoring — Kolkata
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {(["normal","warning","critical"] as const).map(s => {
                const count = nodes.filter(n => n.status === s).length;
                const st = STATUS[s];
                return (
                  <div key={s} style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "5px 12px", borderRadius: 20,
                    background: st.bg, border: `1px solid ${st.border}`,
                  }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: st.color, flexShrink: 0 }}/>
                    <span style={{ color: st.color, fontSize: 12, fontWeight: 600 }}>{count} {st.label}</span>
                  </div>
                );
              })}
              {/* Fullscreen toggle */}
              <button
                onClick={() => setIsFullscreen(true)}
                title="Fullscreen"
                style={{
                  marginLeft: 4,
                  background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8, padding: "6px 8px", cursor: "pointer", color: "#94a3b8",
                  display: "flex", alignItems: "center", transition: "background 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
                onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
              >
                <Maximize2 size={15}/>
              </button>
            </div>
          </div>
        )}

        {/* ── Map wrapper — flex:1 normally, position:fixed when fullscreen ── */}
        <div
          className={isFullscreen ? "map-fullscreen-wrap" : ""}
          style={isFullscreen ? {} : { flex: 1, minHeight: 0, maxHeight: "100%", position: "relative", overflow: "hidden" }}
        >
          <MapContainer
            center={[22.5726, 88.3639]}
            zoom={13}
            minZoom={12}
            maxZoom={17}
            maxBounds={[
              [22.42, 88.24],   // SW corner — locks map to Kolkata metro area
              [22.72, 88.52],   // NE corner
            ]}
            maxBoundsViscosity={1.0}
            scrollWheelZoom={true}
            style={{ height: "100%", width: "100%", minHeight: 0 }}
            zoomControl={true}
          >
            <MapResizer trigger={isFullscreen} />

            {nodes.map((node) => {
              const dotColor = getDotColor(node.leakScore);
              const radius = getDotRadius(node.leakScore);
              const st = STATUS[node.status];
              return (
                <CircleMarker
                  key={node.id}
                  center={[node.lat, node.lng]}
                  radius={radius}
                  fill
                  fillColor={dotColor}
                  color="#ffffff"
                  weight={2.5}
                  fillOpacity={0.93}
                  className={getDotClass(node.leakScore)}
                  eventHandlers={{ click: () => setSelectedNode(node) }}
                >
                  <Popup>
                    <div style={{ padding: "12px 14px", minWidth: 160 }}>
                      <p style={{ fontWeight: 700, color: "#f1f5f9", margin: "0 0 2px", fontSize: 14 }}>{node.id}</p>
                      <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>{node.name}</p>
                      <div style={{
                        marginTop: 8, display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "2px 8px", borderRadius: 12,
                        background: st.bg, border: `1px solid ${st.border}`,
                      }}>
                        <div style={{ width: 5, height: 5, borderRadius: "50%", background: st.color }}/>
                        <span style={{ color: st.color, fontSize: 11, fontWeight: 600 }}>{st.label}</span>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>

          {/* ── Legend — dark card ── */}
          <div style={{
            position: "absolute", bottom: 20, left: 16, zIndex: 400,
            background: "#111827",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 12, padding: "12px 14px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
          }}>
            <p style={{
              color: "#64748b", fontSize: 10, fontWeight: 700,
              letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 9px",
            }}>
              Leak Score Intensity
            </p>
            {[
              { color: "#ef4444", label: "Critical  ≥ 70%" },
              { color: "#f59e0b", label: "Warning  30–69%" },
              { color: "#22c55e", label: "Normal    < 30%" },
            ].map(({ color, label }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <div style={{
                  width: 10, height: 10, borderRadius: "50%",
                  background: color,
                  boxShadow: `0 0 5px ${color}88`,
                  flexShrink: 0,
                }}/>
                <span style={{ color: "#94a3b8", fontSize: 11, fontWeight: 500 }}>{label}</span>
              </div>
            ))}
          </div>

          {/* ── Fullscreen exit button ── */}
          {isFullscreen && (
            <button
              onClick={() => setIsFullscreen(false)}
              title="Exit fullscreen"
              style={{
                position: "absolute", top: 14, right: 14, zIndex: 500,
                background: "#111827", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 9, padding: "7px 10px", cursor: "pointer", color: "#94a3b8",
                display: "flex", alignItems: "center", gap: 6,
                boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
                transition: "background 0.15s",
                fontSize: 12, fontWeight: 600,
              }}
              onMouseEnter={e => (e.currentTarget.style.background = "#1e293b")}
              onMouseLeave={e => (e.currentTarget.style.background = "#111827")}
            >
              <Minimize2 size={14}/> Exit Fullscreen
            </button>
          )}

          {/* ── Node Detail Panel ── */}
          {selectedNode && (() => {
            const st = STATUS[selectedNode.status];
            const leakColor = getDotColor(selectedNode.leakScore);
            return (
              <div
                className="node-panel"
                style={{
                  position: "absolute",
                  top: isFullscreen ? 14 : 16,
                  right: isFullscreen ? 14 : 16,
                  zIndex: 450,
                  width: 300,
                  background: "rgba(17,24,39,0.97)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 14, overflow: "hidden",
                  boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
                  backdropFilter: "blur(12px)",
                  // shift left when fullscreen exit button is also showing
                  marginRight: isFullscreen ? 150 : 0,
                }}
              >
                <div style={{ height: 2, background: `linear-gradient(90deg, ${st.color}, transparent)` }}/>
                <div style={{ padding: "14px 16px" }}>

                  {/* Title */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                        <MapPin size={13} color={st.color}/>
                        <span style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 15 }}>{selectedNode.id}</span>
                      </div>
                      <p style={{ color: "#475569", fontSize: 12, margin: 0 }}>{selectedNode.name}</p>
                    </div>
                    <button
                      onClick={() => setSelectedNode(null)}
                      style={{
                        background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: 7, padding: "4px 6px", cursor: "pointer", color: "#64748b",
                        display: "flex", alignItems: "center", transition: "background 0.15s",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
                    >
                      <X size={14}/>
                    </button>
                  </div>

                  {/* Status + pipeline + zone */}
                  <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
                    <div style={{
                      flex: 1, padding: "8px 10px", borderRadius: 9,
                      background: st.bg, border: `1px solid ${st.border}`,
                      display: "flex", flexDirection: "column", gap: 2,
                    }}>
                      <span style={{ color: "#475569", fontSize: 10, fontWeight: 500 }}>STATUS</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <div style={{ width: 6, height: 6, borderRadius: "50%", background: st.color }}/>
                        <span style={{ color: st.color, fontSize: 13, fontWeight: 600 }}>{st.label}</span>
                      </div>
                    </div>
                    <div style={{
                      flex: 1, padding: "8px 10px", borderRadius: 9,
                      background: selectedNode.pipelineType === "Water" ? "rgba(6,182,212,0.08)" : "rgba(245,158,11,0.08)",
                      border: `1px solid ${selectedNode.pipelineType === "Water" ? "rgba(6,182,212,0.2)" : "rgba(245,158,11,0.2)"}`,
                      display: "flex", flexDirection: "column", gap: 2,
                    }}>
                      <span style={{ color: "#475569", fontSize: 10, fontWeight: 500 }}>PIPELINE</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        {selectedNode.pipelineType === "Water"
                          ? <Droplet size={12} color="#06b6d4"/>
                          : <Wind size={12} color="#f59e0b"/>}
                        <span style={{ color: selectedNode.pipelineType === "Water" ? "#06b6d4" : "#f59e0b", fontSize: 13, fontWeight: 600 }}>
                          {selectedNode.pipelineType}
                        </span>
                      </div>
                    </div>
                    <div style={{
                      flex: 1, padding: "8px 10px", borderRadius: 9,
                      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)",
                      display: "flex", flexDirection: "column", gap: 2,
                    }}>
                      <span style={{ color: "#475569", fontSize: 10, fontWeight: 500 }}>ZONE</span>
                      <span style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600 }}>{selectedNode.zone}</span>
                    </div>
                  </div>

                  {/* Leak score bar */}
                  <div style={{
                    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: 10, padding: "11px 13px", marginBottom: 12,
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <AlertCircle size={13} color="#94a3b8"/>
                        <span style={{ color: "#64748b", fontSize: 12 }}>Leak Score</span>
                      </div>
                      <span style={{ color: leakColor, fontWeight: 800, fontSize: 18 }}>{selectedNode.leakScore}%</span>
                    </div>
                    <div style={{ height: 5, borderRadius: 4, background: "rgba(255,255,255,0.07)" }}>
                      <div style={{
                        height: "100%", borderRadius: 4,
                        width: `${selectedNode.leakScore}%`,
                        background: leakColor,
                        transition: "width 0.8s cubic-bezier(0.22,1,0.36,1)",
                        boxShadow: `0 0 8px ${leakColor}66`,
                      }}/>
                    </div>
                  </div>

                  {/* Sensor readings */}
                  <div style={{ marginBottom: 12 }}>
                    <p style={{ color: "#334155", fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 7px" }}>
                      Sensor Readings
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                      {[
                        { icon: Activity,    label: "Pressure",    value: `${selectedNode.sensorValues.pressure} bar`,   color: "#3b82f6" },
                        { icon: Thermometer, label: "Temperature", value: `${selectedNode.sensorValues.temperature}°C`,  color: "#f59e0b" },
                        { icon: Zap,         label: "Vibration",   value: `${selectedNode.sensorValues.vibration} m/s²`, color: "#8b5cf6" },
                      ].map(({ icon: Icon, label, value, color }) => (
                        <div key={label} style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)",
                          borderRadius: 8, padding: "7px 10px",
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                            <div style={{
                              width: 24, height: 24, borderRadius: 6,
                              background: `${color}18`, border: `1px solid ${color}33`,
                              display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                              <Icon size={12} color={color}/>
                            </div>
                            <span style={{ color: "#64748b", fontSize: 12 }}>{label}</span>
                          </div>
                          <span style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 600 }}>{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Coords + timestamp */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{
                      fontFamily: "monospace", fontSize: 10, color: "#334155",
                      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.05)",
                      borderRadius: 6, padding: "3px 7px",
                    }}>
                      {selectedNode.lat.toFixed(4)}, {selectedNode.lng.toFixed(4)}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <Clock size={11} color="#334155"/>
                      <span style={{ color: "#334155", fontSize: 11 }}>{selectedNode.lastUpdate}</span>
                    </div>
                  </div>

                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </Layout>
  );
};

export default MapView;
