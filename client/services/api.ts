import {
  Node,
  Alert,
  MaintenanceLog,
  Notification,
  LiveSensorData,
} from "./types";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "https://civi-shield.onrender.com").replace(/\/$/, "");

const AUTH_USER_KEY = "authUser";
const AUTH_TOKENS_KEY = "authTokens";

type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  timestamp?: string;
};

export type Role = "ADMIN" | "OPERATOR" | "MAINTENANCE";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  phoneNumber?: string;
  role: Role | string;
}

type AuthResponse = {
  userId: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  role: Role;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
};

type BackendNode = {
  id: string;
  zoneId?: string;
  gatewayId?: string;
  pipelineType?: "WATER" | "GAS";
  latitude?: number;
  longitude?: number;
  firmwareVersion?: string;
  batteryLevel?: number;
  signalStrength?: number;
  expectedFlowRate?: number;
  status?: "ONLINE" | "OFFLINE" | "FAULTY" | "MAINTENANCE";
  installationDate?: string;
  lastSeen?: string;
};

type BackendCity = {
  id: string;
  cityName: string;
  state?: string;
  country?: string;
};

type BackendZone = {
  id: string;
  cityId?: string;
  zoneName: string;
};

type BackendGateway = {
  id: string;
  gatewayName: string;
  location?: string;
  ipAddress?: string;
  status?: "ONLINE" | "OFFLINE" | "DEGRADED";
};

type BackendSensorData = {
  id: string;
  nodeId: string;
  zoneId?: string;
  flowRate?: number;
  totalVolume?: number;
  pressure?: number;
  sound?: boolean;
  soundLevel?: number;
  piezo?: number;
  vibration?: number;
  leakScore?: number;
  riskScore?: number;
  deviceRiskScore?: number;
  prediction?: string;
  confidence?: number;
  systemHealth?: number;
  aiFallback?: boolean;
  decisionSource?: string;
  fallbackReason?: string;
  abnormalSensorCount?: number;
  expectedFlowRate?: number;
  flowDeviationPercent?: number;
  vibrationDelta?: number;
  systemState?: string;
  leakStatus?: string;
  timestamp?: string;
};

type BackendAlert = {
  id: string;
  nodeId: string;
  zoneId?: string;
  pipelineType?: "WATER" | "GAS";
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message?: string;
  status?: "OPEN" | "ACKNOWLEDGED" | "RESOLVED";
  leakScore?: number;
  flowRate?: number;
  totalVolume?: number;
  piezo?: number;
  sound?: boolean;
  soundLevel?: number;
  vibration?: number;
  riskScore?: number;
  prediction?: string;
  confidence?: number;
  systemState?: string;
  systemHealth?: number;
  aiFallback?: boolean;
  decisionSource?: string;
  timestamp?: string;
};

type BackendMaintenanceLog = {
  id: string;
  nodeId: string;
  technician?: string;
  problem?: string;
  actionTaken?: string;
  status?: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  date?: string;
};

type DashboardSummary = {
  totalNodes: number;
  onlineNodes: number;
  gasLeakCount?: number;
  waterLeakCount: number;
  activeAlerts?: number;
  todayAlerts?: number;
  criticalAlerts?: number;
  aiRiskScore?: number;
  systemHealthScore?: number;
  currentState?: string;
  nodeId?: string;
  lastAlert?: BackendAlert;
  latestLeak?: BackendSensorData;
  systemHealth: "HEALTHY" | "DEGRADED" | "CRITICAL" | "UNKNOWN";
};

type LocalNodeInput = {
  nodeId: string;
  zone: string;
  pipelineType: "Water" | "Gas";
  latitude?: number;
  longitude?: number;
};

export type AnalyticsSummary = {
  totalAlerts: number;
  resolvedAlerts: number;
  activeAlerts: number;
};

export type FullSystemSummary = {
  generatedAt: string;
  stats: {
    totalNodes: number;
    activeNodes: number;
    gasLeakAlerts: number;
    waterLeakAlerts: number;
    systemHealth: number;
  };
  nodes: Node[];
  alerts: Alert[];
  maintenance: MaintenanceLog[];
  zones: Array<{ zone: string; nodeCount: number }>;
  leakTrend: Array<{ time: string; water: number; gas: number }>;
  scoreTrend: Array<{ date: string; score: number }>;
  activity: Array<{ time: string; activity: number }>;
};

type PageResponse<T> = {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
};

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getStoredTokens(): AuthTokens | null {
  const raw = localStorage.getItem(AUTH_TOKENS_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredAuth(user: AuthUser, tokens: AuthTokens) {
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  localStorage.setItem(AUTH_TOKENS_KEY, JSON.stringify(tokens));
}

export function clearStoredAuth() {
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(AUTH_TOKENS_KEY);
}

function authHeaders(headers?: HeadersInit): HeadersInit {
  const tokens = getStoredTokens();
  return {
    "Content-Type": "application/json",
    ...(tokens?.accessToken ? { Authorization: `Bearer ${tokens.accessToken}` } : {}),
    ...headers,
  };
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "message" in payload
        ? String((payload as { message?: string }).message)
        : response.statusText;
    throw new ApiError(message || "Request failed", response.status);
  }

  if (typeof payload === "object" && payload !== null && "data" in payload) {
    return (payload as ApiEnvelope<T>).data;
  }

  return payload as T;
}

async function refreshAccessToken(): Promise<boolean> {
  const tokens = getStoredTokens();
  if (!tokens?.refreshToken) return false;

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: tokens.refreshToken }),
    });
    const auth = await parseResponse<AuthResponse>(response);
    const user: AuthUser = {
      id: auth.userId,
      email: auth.email,
      name: auth.fullName,
      phoneNumber: auth.phoneNumber,
      role: auth.role,
    };
    setStoredAuth(user, {
      accessToken: auth.accessToken,
      refreshToken: auth.refreshToken,
      tokenType: auth.tokenType,
    });
    return true;
  } catch {
    clearStoredAuth();
    return false;
  }
}

async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: authHeaders(options.headers),
  });

  if (response.status === 401 && retry && path !== "/api/auth/refresh") {
    const refreshed = await refreshAccessToken();
    if (refreshed) return request<T>(path, options, false);
  }

  return parseResponse<T>(response);
}

function toTitle(value?: string) {
  if (!value) return "";
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function percent(value?: number) {
  if (!value) return 0;
  const asPercent = value <= 1 ? value * 100 : value;
  return Math.max(0, Math.min(100, Math.round(asPercent)));
}

function normalizeLiveRisk(reading: BackendSensorData) {
  const payload = reading as BackendSensorData & Record<string, unknown>;
  const rawRisk =
    reading.riskScore ??
    (typeof payload.risk_score === "number" ? payload.risk_score : undefined) ??
    reading.deviceRiskScore;

  if (rawRisk !== undefined && rawRisk !== null) {
    const numericRisk = Number(rawRisk);
    if (!Number.isNaN(numericRisk)) {
      const risk = numericRisk <= 1 ? numericRisk * 100 : numericRisk;
      return Math.round(Math.max(0, Math.min(100, risk)) * 10) / 10;
    }
  }

  if (reading.deviceRiskScore !== undefined && reading.deviceRiskScore !== null) {
    const risk = reading.deviceRiskScore <= 1 ? reading.deviceRiskScore * 100 : reading.deviceRiskScore;
    return Math.round(Math.max(0, Math.min(100, risk)) * 10) / 10;
  }
  return percent(reading.leakScore);
}

function mapLiveSensorData(reading: BackendSensorData): LiveSensorData {
  const riskScore = normalizeLiveRisk(reading);
  return {
    nodeId: reading.nodeId,
    flowRate: reading.flowRate ?? 0,
    totalVolume: reading.totalVolume ?? 0,
    piezo: reading.piezo ?? 0,
    sound: reading.sound,
    soundLevel: reading.soundLevel ?? 0,
    vibration: reading.vibration ?? 0,
    riskScore,
    prediction: reading.prediction,
    confidence: reading.confidence,
    systemHealth: reading.systemHealth ?? Math.max(0, 100 - riskScore),
    systemState: reading.systemState || toTitle(reading.leakStatus) || "UNKNOWN",
    aiFallback: reading.aiFallback,
    decisionSource: reading.decisionSource,
    timestamp: reading.timestamp,
  };
}

function formatRelativeTime(value?: string) {
  if (!value) return "unknown";

  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return "unknown";

  const diffMs = Date.now() - timestamp;
  const minutes = Math.max(0, Math.floor(diffMs / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  return `${Math.floor(hours / 24)} day ago`;
}

function formatDateTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizeNodeId(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, "-");
}

const LOCAL_CITY = {
  cityName: "Local Control City",
  state: "Local",
  country: "Local",
};

const LOCAL_GATEWAY = {
  gatewayName: "LOCAL-GATEWAY-001",
  location: "Local Control Center",
  ipAddress: "127.0.0.1",
  status: "ONLINE",
};

async function ensureLocalCity(): Promise<BackendCity> {
  const cities = await request<BackendCity[]>("/api/cities").catch((): BackendCity[] => []);
  const existing = cities.find((city) => city.cityName.toLowerCase() === LOCAL_CITY.cityName.toLowerCase());
  if (existing) return existing;

  return request<BackendCity>("/api/cities", {
    method: "POST",
    body: JSON.stringify(LOCAL_CITY),
  });
}

async function ensureLocalZone(zoneName: string): Promise<BackendZone> {
  const cleanZoneName = zoneName.trim();
  const zones = await request<BackendZone[]>("/api/zones").catch((): BackendZone[] => []);
  const existing = zones.find((zone) => zone.zoneName.toLowerCase() === cleanZoneName.toLowerCase());
  if (existing) return existing;

  const city = await ensureLocalCity();
  return request<BackendZone>("/api/zones", {
    method: "POST",
    body: JSON.stringify({
      cityId: city.id,
      zoneName: cleanZoneName,
      area: 0,
      riskLevel: "LOW",
    }),
  });
}

async function ensureLocalGateway(): Promise<BackendGateway> {
  const gateways = await request<BackendGateway[]>("/api/gateways").catch((): BackendGateway[] => []);
  const existing = gateways.find((gateway) => gateway.gatewayName === LOCAL_GATEWAY.gatewayName);
  if (existing) return existing;

  return request<BackendGateway>("/api/gateways", {
    method: "POST",
    body: JSON.stringify(LOCAL_GATEWAY),
  });
}

function latestSensorByNode(readings: BackendSensorData[]) {
  const map = new Map<string, BackendSensorData>();
  readings.forEach((reading) => {
    const current = map.get(reading.nodeId);
    if (!current || new Date(reading.timestamp || 0) > new Date(current.timestamp || 0)) {
      map.set(reading.nodeId, reading);
    }
  });
  return map;
}

async function loadZoneMap(): Promise<Map<string, string>> {
  const zones: BackendZone[] = await request<BackendZone[]>("/api/zones").catch((): BackendZone[] => []);
  return new Map<string, string>(zones.map((zone): [string, string] => [zone.id, zone.zoneName]));
}

async function loadBackendAlerts(size = 100): Promise<BackendAlert[]> {
  const page = await request<PageResponse<BackendAlert>>(`/api/alerts/history?page=0&size=${size}`).catch(
    (): PageResponse<BackendAlert> => ({
      content: [],
      pageNumber: 0,
      pageSize: size,
      totalElements: 0,
      totalPages: 0,
      last: true,
    }),
  );
  return page.content ?? [];
}

async function loadLatestSensorMap(): Promise<Map<string, BackendSensorData>> {
  const latest: BackendSensorData[] = await request<BackendSensorData[]>("/sensor-data/latest").catch(
    (): BackendSensorData[] => [],
  );
  return latestSensorByNode(latest);
}

function mapNode(node: BackendNode, zoneMap: Map<string, string>, sensorMap: Map<string, BackendSensorData>): Node {
  const latest = sensorMap.get(node.id);
  const leakScore = latest ? normalizeLiveRisk(latest) : 0;
  const backendStatus = node.status || "OFFLINE";
  const aiState = (latest?.systemState || "").toUpperCase();
  const status: Node["status"] =
    backendStatus === "OFFLINE"
      ? "offline"
      : aiState === "CRITICAL" || leakScore > 80 || backendStatus === "FAULTY"
        ? "critical"
        : aiState === "WARNING" || aiState === "CHECK" || leakScore > 30 || backendStatus === "MAINTENANCE"
          ? "warning"
          : "online";

  return {
    id: node.id,
    zone: zoneMap.get(node.zoneId || "") || node.zoneId || "Unassigned",
    pipelineType: node.pipelineType === "GAS" ? "Gas" : "Water",
    status,
    leakScore,
    expectedFlowRate: node.expectedFlowRate,
    lastSeen: formatRelativeTime(node.lastSeen),
    lat: node.latitude ?? 0,
    lng: node.longitude ?? 0,
    sensorValues: {
      pressure: latest?.pressure ?? 0,
      temperature: 0,
      vibration: latest?.vibration ?? 0,
    },
  };
}

function mapAlert(alert: BackendAlert, zoneMap: Map<string, string>): Alert {
  const riskScore = alert.riskScore ?? percent(alert.leakScore);
  return {
    id: alert.id,
    nodeId: alert.nodeId,
    zone: zoneMap.get(alert.zoneId || "") || alert.zoneId || "Unknown",
    type: alert.pipelineType === "WATER" ? "Water Leak" : alert.pipelineType === "GAS" ? "Gas Leak" : "Warning",
    severity: (toTitle(alert.severity) || "Low") as Alert["severity"],
    status:
      alert.status === "RESOLVED"
        ? "Resolved"
        : alert.status === "ACKNOWLEDGED"
        ? "Acknowledged"
        : "Active",
    timestamp: formatDateTime(alert.timestamp),
    description: alert.message || "Leak alert",
    flowRate: alert.flowRate ?? 0,
    piezo: alert.piezo ?? 0,
    sound: alert.sound,
    soundLevel: alert.soundLevel ?? 0,
    vibration: alert.vibration ?? 0,
    riskScore,
    prediction: alert.prediction || (riskScore > 60 ? "LEAK" : "NO_LEAK"),
    systemState: alert.systemState || (riskScore > 80 ? "CRITICAL" : riskScore > 60 ? "WARNING" : riskScore > 30 ? "CHECK" : "SAFE"),
    confidence: alert.confidence,
    systemHealth: alert.systemHealth ?? Math.max(0, 100 - riskScore),
    aiFallback: alert.aiFallback,
    decisionSource: alert.decisionSource,
  };
}

function mapMaintenanceLog(log: BackendMaintenanceLog): MaintenanceLog {
  return {
    id: log.id,
    nodeId: log.nodeId,
    issue: log.problem || "",
    actionTaken: log.actionTaken || "",
    technician: log.technician || "",
    date: log.date ? log.date.slice(0, 10) : "",
    status: log.status === "COMPLETED" ? "Completed" : log.status === "IN_PROGRESS" ? "In Progress" : "Pending",
  };
}

function maintenanceStatusToBackend(status: MaintenanceLog["status"]) {
  if (status === "Completed") return "COMPLETED";
  if (status === "In Progress") return "IN_PROGRESS";
  return "PENDING";
}

function legacySystemHealthPercent(health?: DashboardSummary["systemHealth"]) {
  if (health === "HEALTHY") return 92;
  if (health === "DEGRADED") return 68;
  if (health === "CRITICAL") return 35;
  return 0;
}

async function loadSensorPage(size = 300): Promise<BackendSensorData[]> {
  const page = await request<PageResponse<BackendSensorData>>(`/sensor-data?page=0&size=${size}`).catch(
    (): PageResponse<BackendSensorData> => ({
      content: [],
      pageNumber: 0,
      pageSize: size,
      totalElements: 0,
      totalPages: 0,
      last: true,
    }),
  );
  return page.content ?? [];
}

function buildLeakDetectionTrend(
  readings: BackendSensorData[],
  alerts: BackendAlert[],
  nodes: BackendNode[],
) {
  const now = Date.now();
  const windowHours = 4;
  const buckets = Array.from({ length: 6 }, (_, index) => {
    const start = now - (5 - index) * windowHours * 60 * 60 * 1000;
    return {
      start,
      end: start + windowHours * 60 * 60 * 1000,
      time: new Date(start).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      water: 0,
      gas: 0,
    };
  });
  const typeByNode = new Map(nodes.map((node) => [node.id, node.pipelineType]));

  readings.forEach((reading) => {
    const stamp = new Date(reading.timestamp || 0).getTime();
    if (!stamp || percent(reading.leakScore) < 65) return;
    const bucket = buckets.find((item) => stamp >= item.start && stamp < item.end);
    if (!bucket) return;
    const type = typeByNode.get(reading.nodeId);
    if (type === "WATER") bucket.water += 1;
    else bucket.gas += 1;
  });

  alerts.forEach((alert) => {
    const stamp = new Date(alert.timestamp || 0).getTime();
    if (!stamp) return;
    const bucket = buckets.find((item) => stamp >= item.start && stamp < item.end);
    if (!bucket) return;
    if (alert.pipelineType === "WATER") bucket.water += 1;
    if (alert.pipelineType === "GAS") bucket.gas += 1;
  });

  return buckets.map(({ time, water, gas }) => ({ time, water, gas }));
}

function readNotificationIds(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem("readNotifications") || "[]"));
  } catch {
    return new Set();
  }
}

function storeNotificationId(id: string) {
  const readIds = readNotificationIds();
  readIds.add(id);
  localStorage.setItem("readNotifications", JSON.stringify(Array.from(readIds)));
}

function makeNotification(id: string, type: Notification["type"], message: string, timestamp?: string): Notification {
  return {
    id,
    type,
    message,
    timestamp: timestamp ? formatRelativeTime(timestamp) : "just now",
    read: readNotificationIds().has(id),
  };
}

function parseStompFrames(data: string) {
  return data
    .split("\u0000")
    .map((frame) => frame.trim())
    .filter(Boolean)
    .map((frame) => {
      const [headerText, body = ""] = frame.split("\n\n");
      const command = headerText.split("\n")[0];
      const destination = headerText.match(/^destination:(.+)$/m)?.[1]?.trim() || "";
      return { command, destination, body };
    });
}

function stompFrame(command: string, headers: Record<string, string>, body = "") {
  const headerLines = Object.entries(headers).map(([key, value]) => `${key}:${value}`);
  return `${command}\n${headerLines.join("\n")}\n\n${body}\u0000`;
}

export const authApi = {
  login: (email: string, password: string) =>
    request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (data: { fullName: string; email: string; password: string; phoneNumber?: string; role?: Role }) =>
    request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        fullName: data.fullName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        password: data.password,
        role: data.role || "ADMIN",
      }),
    }),

  forgotPassword: (email: string) =>
    request<void>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
};

export const apiService = {
  getNodes: async (): Promise<Node[]> => {
    const [nodes, zoneMap, sensorMap] = await Promise.all([
      request<BackendNode[]>("/api/nodes"),
      loadZoneMap(),
      loadLatestSensorMap(),
    ]);
    return nodes.map((node) => mapNode(node, zoneMap, sensorMap));
  },

  getNodeById: async (id: string): Promise<Node | null> => {
    const [node, zoneMap, sensorMap] = await Promise.all([
      request<BackendNode>(`/api/nodes/${id}`).catch(() => null),
      loadZoneMap(),
      loadLatestSensorMap(),
    ]);
    return node ? mapNode(node, zoneMap, sensorMap) : null;
  },

  createNode: async (data: LocalNodeInput): Promise<Node> => {
    const [zone, gateway] = await Promise.all([
      ensureLocalZone(data.zone),
      ensureLocalGateway(),
    ]);
    const node = await request<BackendNode>("/api/nodes", {
      method: "POST",
      body: JSON.stringify({
        nodeId: normalizeNodeId(data.nodeId),
        zoneId: zone.id,
        gatewayId: gateway.id,
        pipelineType: data.pipelineType.toUpperCase(),
        latitude: data.latitude ?? 22.5726,
        longitude: data.longitude ?? 88.3639,
        firmwareVersion: "local-1.0.0",
        batteryLevel: 100,
        signalStrength: -45,
        expectedFlowRate: 0,
        status: "ONLINE",
        installationDate: new Date().toISOString(),
      }),
    });
    const zoneMap = await loadZoneMap();
    const sensorMap = await loadLatestSensorMap();
    window.dispatchEvent(new CustomEvent("civishield:data-updated"));
    return mapNode(node, zoneMap, sensorMap);
  },

  updateNode: async (id: string, data: Partial<Node>): Promise<Node> => {
    const existing = await request<BackendNode>(`/api/nodes/${id}`);
    const updated = await request<BackendNode>(`/api/nodes/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        zoneId: existing.zoneId,
        gatewayId: existing.gatewayId,
        pipelineType: data.pipelineType ? data.pipelineType.toUpperCase() : existing.pipelineType,
        latitude: data.lat ?? existing.latitude,
        longitude: data.lng ?? existing.longitude,
        firmwareVersion: existing.firmwareVersion,
        batteryLevel: existing.batteryLevel,
        signalStrength: existing.signalStrength,
        expectedFlowRate: existing.expectedFlowRate,
        status: data.status === "offline" ? "OFFLINE" : "ONLINE",
        installationDate: existing.installationDate,
      }),
    });
    const zoneMap = await loadZoneMap();
    const sensorMap = await loadLatestSensorMap();
    return mapNode(updated, zoneMap, sensorMap);
  },

  getAlerts: async (): Promise<Alert[]> => {
    const [alerts, zoneMap] = await Promise.all([
      loadBackendAlerts(100),
      loadZoneMap(),
    ]);
    return alerts.map((alert) => mapAlert(alert, zoneMap));
  },

  getAlertsByZone: async (zone: string): Promise<Alert[]> => {
    const alerts = await apiService.getAlerts();
    return alerts.filter((alert) => alert.zone === zone);
  },

  getAlertsBySeverity: async (severity: string): Promise<Alert[]> => {
    const alerts = await apiService.getAlerts();
    return alerts.filter((alert) => alert.severity.toLowerCase() === severity.toLowerCase());
  },

  getAlertsByStatus: async (status: string): Promise<Alert[]> => {
    const alerts = await apiService.getAlerts();
    return alerts.filter((alert) => alert.status.toLowerCase() === status.toLowerCase());
  },

  acknowledgeAlert: async (id: string): Promise<Alert> => {
    const [alert, zoneMap] = await Promise.all([
      request<BackendAlert>(`/api/alerts/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "ACKNOWLEDGED" }),
      }),
      loadZoneMap(),
    ]);
    return mapAlert(alert, zoneMap);
  },

  resolveAlert: async (id: string): Promise<Alert> => {
    const [alert, zoneMap] = await Promise.all([
      request<BackendAlert>(`/api/alerts/${id}/resolve`, { method: "POST" }),
      loadZoneMap(),
    ]);
    return mapAlert(alert, zoneMap);
  },

  getMaintenanceLogs: async (): Promise<MaintenanceLog[]> => {
    const page = await request<PageResponse<BackendMaintenanceLog>>("/api/maintenance?page=0&size=100");
    return page.content.map(mapMaintenanceLog);
  },

  addMaintenanceLog: async (data: Omit<MaintenanceLog, "id">): Promise<MaintenanceLog> => {
    const date = data.date.includes("T") ? data.date : `${data.date}T00:00:00Z`;
    const log = await request<BackendMaintenanceLog>("/api/maintenance", {
      method: "POST",
      body: JSON.stringify({
        nodeId: data.nodeId,
        technician: data.technician,
        problem: data.issue,
        actionTaken: data.actionTaken,
        status: maintenanceStatusToBackend(data.status),
        date,
      }),
    });
    return mapMaintenanceLog(log);
  },

  getNotifications: async (): Promise<Notification[]> => {
    const [backendAlerts, zoneMap, nodes, maintenance] = await Promise.all([
      loadBackendAlerts(8),
      loadZoneMap(),
      apiService.getNodes().catch((): Node[] => []),
      apiService.getMaintenanceLogs().catch((): MaintenanceLog[] => []),
    ]);
    const alerts = backendAlerts.map((alert) => mapAlert(alert, zoneMap));
    const alertNotifications = alerts.slice(0, 8).map((alert) =>
      makeNotification(
        `alert-${alert.id}`,
        "alert",
        `${alert.severity} ${alert.type} at ${alert.zone} (${alert.nodeId})`,
        backendAlerts.find((item) => item.id === alert.id)?.timestamp,
      ),
    );
    const nodeNotifications = nodes
      .filter((node) => node.status === "critical" || node.status === "warning" || node.status === "offline")
      .slice(0, 6)
      .map((node) =>
        makeNotification(
          `node-${node.id}-${node.status}`,
          "node",
          `${node.id} is ${node.status} in ${node.zone}`,
          undefined,
        ),
      );
    const maintenanceNotifications = maintenance
      .filter((log) => log.status !== "Completed")
      .slice(0, 4)
      .map((log) =>
        makeNotification(
          `maintenance-${log.id}`,
          "maintenance",
          `${log.status} maintenance for ${log.nodeId}`,
          log.date,
        ),
      );
    return [...alertNotifications, ...nodeNotifications, ...maintenanceNotifications].slice(0, 12);
  },

  markNotificationAsRead: async (id: string): Promise<Notification> => {
    storeNotificationId(id);
    return {
      id,
      type: "alert",
      message: "Notification read",
      timestamp: "just now",
      read: true,
    };
  },

  getDashboardStats: async () => {
    const summary = await request<DashboardSummary>("/api/dashboard/summary");
    const latest = summary.latestLeak;
    const riskScore = summary.aiRiskScore ?? (latest ? normalizeLiveRisk(latest) : 0);
    const systemHealth = summary.systemHealthScore ?? (latest ? Math.max(0, 100 - riskScore) : legacySystemHealthPercent(summary.systemHealth));
    return {
      totalNodes: summary.totalNodes,
      activeNodes: summary.onlineNodes,
      gasLeakAlerts: summary.gasLeakCount ?? 0,
      waterLeakAlerts: summary.waterLeakCount,
      systemHealth: Math.round(systemHealth),
      aiRiskScore: Math.round(riskScore * 10) / 10,
      currentState: summary.currentState || latest?.systemState || "SAFE",
      lastAlert: summary.lastAlert ? mapAlert(summary.lastAlert, new Map()) : null,
      todayAlerts: summary.todayAlerts ?? 0,
      criticalAlerts: summary.criticalAlerts ?? 0,
      nodeId: summary.nodeId || latest?.nodeId || "",
      wifiStatus: "Connected",
      nodeStatus: summary.onlineNodes > 0 ? "Online" : "Offline",
    };
  },

  getLiveSensorData: async (): Promise<LiveSensorData | null> => {
    const readings = await request<BackendSensorData[]>("/api/iot/latest");
    const latest = readings[0];
    return latest ? mapLiveSensorData(latest) : null;
  },

  getZoneStatus: async () => {
    const stats = await request<Record<string, number>>("/api/dashboard/zone-statistics");
    return Object.entries(stats).map(([zone, nodeCount]) => ({ zone, nodeCount }));
  },

  getSensorData: async (nodeId: string) => {
    const page = await request<PageResponse<BackendSensorData>>(`/sensor-data/node/${nodeId}?page=0&size=24`);
    return page.content
      .slice()
      .reverse()
      .map((reading) => ({
        time: reading.timestamp ? new Date(reading.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "",
        pressure: reading.pressure ?? 0,
        temperature: 0,
        vibration: reading.vibration ?? 0,
      }));
  },

  getLeakFrequencyByZone: async () => {
    const alerts = await apiService.getAlerts();
    const counts = alerts.reduce<Record<string, number>>((acc, alert) => {
      acc[alert.zone] = (acc[alert.zone] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([zone, count]) => ({ zone, count }));
  },

  getAnalyticsSummary: async (): Promise<AnalyticsSummary> => {
    const alerts = await apiService.getAlerts();
    return {
      totalAlerts: alerts.length,
      resolvedAlerts: alerts.filter((alert) => alert.status === "Resolved").length,
      activeAlerts: alerts.filter((alert) => alert.status === "Active" || alert.status === "Acknowledged").length,
    };
  },

  getLeakDetectionTrend: async () => {
    const [readings, alerts, nodes] = await Promise.all([
      loadSensorPage(500),
      loadBackendAlerts(500),
      request<BackendNode[]>("/api/nodes").catch((): BackendNode[] => []),
    ]);
    return buildLeakDetectionTrend(readings, alerts, nodes);
  },

  getWaterChartData: async () => {
    const readings = await loadSensorPage(120);
    return readings
      .slice()
      .reverse()
      .map((reading) => {
        const riskScore = normalizeLiveRisk(reading);
        return {
          time: reading.timestamp
            ? new Date(reading.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
            : "",
          timestamp: reading.timestamp || "",
          flowRate: Math.round((reading.flowRate ?? 0) * 100) / 100,
          aiRiskScore: riskScore,
          systemHealth: Math.max(0, Math.round(100 - riskScore)),
          state: reading.systemState || "SAFE",
        };
      });
  },

  hasGasNodes: async () => {
    const nodes = await request<BackendNode[]>("/api/nodes").catch((): BackendNode[] => []);
    return nodes.some((node) => node.pipelineType === "GAS");
  },

  getLeakScoreTrend: async () => {
    const readings = await loadSensorPage(500);
    const dayMap = readings.reduce<Record<string, { total: number; count: number }>>((acc, reading) => {
      if (!reading.timestamp) return acc;
      const date = new Date(reading.timestamp);
      if (Number.isNaN(date.getTime())) return acc;
      const key = date.toISOString().slice(0, 10);
      acc[key] = acc[key] || { total: 0, count: 0 };
      acc[key].total += normalizeLiveRisk(reading);
      acc[key].count += 1;
      return acc;
    }, {});
    return Object.entries(dayMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7)
      .map(([date, item]) => ({
        date: new Date(date).toLocaleDateString("en-IN", { month: "2-digit", day: "2-digit" }),
        score: item.count ? Math.round(item.total / item.count) : 0,
      }));
  },

  getSystemActivity: async () => {
    const [readings, alerts] = await Promise.all([
      loadSensorPage(500),
      loadBackendAlerts(500),
    ]);
    const counts = [...readings.map((reading) => reading.timestamp), ...alerts.map((alert) => alert.timestamp)]
      .filter(Boolean)
      .reduce<Record<string, number>>((acc, timestamp) => {
      const hour = timestamp
        ? new Date(timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
        : "N/A";
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([time, activity]) => ({ time, activity }));
  },

  getAiAnalytics: async () => {
    const [readings, alerts] = await Promise.all([
      loadSensorPage(1000),
      loadBackendAlerts(1000),
    ]);

    const orderedReadings = readings.slice().reverse();
    const sensorTrend = orderedReadings.slice(-80).map((reading) => {
      const riskScore = normalizeLiveRisk(reading);
      return {
        time: reading.timestamp
          ? new Date(reading.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
          : "",
        flowRate: Math.round((reading.flowRate ?? 0) * 100) / 100,
        aiRiskScore: riskScore,
        systemHealth: Math.max(0, Math.round(100 - riskScore)),
      };
    });

    const alertFrequency = alerts.reduce<Record<string, number>>((acc, alert) => {
      if (!alert.timestamp) return acc;
      const key = new Date(alert.timestamp).toLocaleDateString("en-IN", { month: "2-digit", day: "2-digit" });
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const leakAlerts = alerts.filter((alert) => {
      const state = (alert.systemState || "").toUpperCase();
      return state === "WARNING" || state === "CRITICAL" || (alert.riskScore ?? 0) > 60;
    });

    return {
      sensorTrend,
      alertFrequency: Object.entries(alertFrequency)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-14)
        .map(([date, count]) => ({ date, count })),
      summary: {
        dailyLeaks: leakAlerts.filter((alert) => alert.timestamp && now - new Date(alert.timestamp).getTime() <= dayMs).length,
        weeklyLeaks: leakAlerts.filter((alert) => alert.timestamp && now - new Date(alert.timestamp).getTime() <= 7 * dayMs).length,
        monthlyLeaks: leakAlerts.filter((alert) => alert.timestamp && now - new Date(alert.timestamp).getTime() <= 30 * dayMs).length,
      },
    };
  },

  getFullSystemSummary: async (): Promise<FullSystemSummary> => {
    const [stats, nodes, alerts, maintenance, zones, leakTrend, scoreTrend, activity] = await Promise.all([
      apiService.getDashboardStats(),
      apiService.getNodes(),
      apiService.getAlerts(),
      apiService.getMaintenanceLogs(),
      apiService.getZoneStatus(),
      apiService.getLeakDetectionTrend(),
      apiService.getLeakScoreTrend(),
      apiService.getSystemActivity(),
    ]);
    return {
      generatedAt: new Date().toLocaleString("en-IN"),
      stats,
      nodes,
      alerts,
      maintenance,
      zones,
      leakTrend,
      scoreTrend,
      activity,
    };
  },

  subscribeToRealtimeNotifications: (onNotification: (notification: Notification) => void) => {
    let closed = false;
    let socket: WebSocket | null = null;

    try {
      socket = new WebSocket(`${API_BASE_URL.replace(/^http/, "ws")}/ws-native`);
      socket.onopen = () => {
        socket?.send(stompFrame("CONNECT", { "accept-version": "1.2", "heart-beat": "10000,10000" }));
      };
      socket.onmessage = async (event) => {
        for (const frame of parseStompFrames(String(event.data))) {
          if (frame.command === "CONNECTED") {
            socket?.send(stompFrame("SUBSCRIBE", { id: "alerts", destination: "/topic/alerts" }));
            socket?.send(stompFrame("SUBSCRIBE", { id: "nodes", destination: "/topic/node-status" }));
            continue;
          }
          if (frame.command !== "MESSAGE" || !frame.body) continue;

          try {
            if (frame.destination === "/topic/alerts") {
              const alert = JSON.parse(frame.body) as BackendAlert;
              const zoneMap = await loadZoneMap();
              const mapped = mapAlert(alert, zoneMap);
              onNotification(makeNotification(
                `alert-${mapped.id}-${Date.now()}`,
                "alert",
                `${mapped.severity} ${mapped.type} at ${mapped.zone} (${mapped.nodeId})`,
                alert.timestamp,
              ));
            }
            if (frame.destination === "/topic/node-status") {
              const node = JSON.parse(frame.body) as BackendNode;
              onNotification(makeNotification(
                `node-${node.id}-${node.status}-${Date.now()}`,
                "node",
                `${node.id} is ${(node.status || "UNKNOWN").toLowerCase()}`,
                node.lastSeen,
              ));
            }
          } catch (error) {
            console.error("Realtime notification parse failed", error);
          }
        }
      };
      socket.onerror = () => {
        if (!closed) console.warn("Realtime notifications disconnected; polling fallback remains active.");
      };
    } catch (error) {
      console.warn("Realtime notifications unavailable; polling fallback remains active.", error);
    }

    return () => {
      closed = true;
      socket?.close();
    };
  },

  updateSettings: async (settings: any) => {
    localStorage.setItem("appSettings", JSON.stringify(settings));
    return settings;
  },

  getSettings: async () => {
    const saved = localStorage.getItem("appSettings");
    return saved
      ? JSON.parse(saved)
      : {
          theme: "dark",
          emailAlerts: true,
          smsAlerts: false,
          gasThreshold: 30,
          pressureThreshold: 3.5,
        };
  },
};
