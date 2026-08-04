export interface Node {
  id: string;
  zone: string;
  pipelineType: "Gas" | "Water";
  status: "online" | "warning" | "critical" | "offline";
  leakScore: number;
  expectedFlowRate?: number;
  lastSeen: string;
  lat: number;
  lng: number;
  sensorValues: {
    pressure: number;
    temperature: number;
    vibration: number;
  };
}

export interface Alert {
  id: string;
  nodeId: string;
  zone: string;
  type: "Gas Leak" | "Water Leak" | "Warning" | "Fire";
  severity: "Low" | "Medium" | "High" | "Critical";
  status: "Active" | "Acknowledged" | "Resolved";
  timestamp: string;
  description: string;
  flowRate?: number;
  piezo?: number;
  sound?: boolean;
  soundLevel?: number;
  vibration?: number;
  riskScore?: number;
  prediction?: string;
  systemState?: "SAFE" | "CHECK" | "WARNING" | "CRITICAL" | string;
  confidence?: number;
  systemHealth?: number;
  aiFallback?: boolean;
  decisionSource?: string;
}

export interface MaintenanceLog {
  id: string;
  nodeId: string;
  issue: string;
  actionTaken: string;
  technician: string;
  date: string;
  status: "Pending" | "In Progress" | "Completed";
}

export interface Notification {
  id: string;
  type: "alert" | "node" | "maintenance";
  message: string;
  timestamp: string;
  read: boolean;
}

export interface LiveSensorData {
  nodeId: string;
  flowRate: number;
  totalVolume?: number;
  piezo: number;
  sound?: boolean;
  soundLevel?: number;
  vibration: number;
  riskScore: number;
  prediction?: string;
  confidence?: number;
  systemHealth: number;
  systemState: string;
  aiFallback?: boolean;
  decisionSource?: string;
  timestamp?: string;
}
