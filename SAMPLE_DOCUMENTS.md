# Sample MongoDB Documents — CIVI-SHIELD

Reference documents illustrating the shape of data in each collection. Use these as seed data or for testing with `mongoimport` / Compass.

---

## users
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c01",
  "email": "admin@civishield.io",
  "fullName": "Ananya Rao",
  "password": "$2a$12$abcdefghijklmnopqrstuv.hashedBcryptValueHere",
  "role": "ADMIN",
  "enabled": true,
  "resetPasswordToken": null,
  "resetPasswordTokenExpiry": null,
  "createdAt": "2026-01-10T08:00:00Z",
  "updatedAt": "2026-01-10T08:00:00Z"
}
```

## cities
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c10",
  "cityName": "Durgapur",
  "state": "West Bengal",
  "country": "India",
  "createdAt": "2026-01-10T08:00:00Z",
  "updatedAt": "2026-01-10T08:00:00Z"
}
```

## zones
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c20",
  "cityId": "665f1a2b3c4d5e6f7a8b9c10",
  "zoneName": "Sector-4B Industrial Belt",
  "area": 12.5,
  "riskLevel": "HIGH",
  "createdAt": "2026-01-10T08:05:00Z",
  "updatedAt": "2026-01-10T08:05:00Z"
}
```

## gateways
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c30",
  "gatewayName": "GW-Sector4B-01",
  "location": "Sector-4B Pump House",
  "ipAddress": "10.20.4.11",
  "status": "ONLINE",
  "connectedNodes": ["665f1a2b3c4d5e6f7a8b9c40", "665f1a2b3c4d5e6f7a8b9c41"],
  "lastHeartbeat": "2026-07-06T09:15:00Z",
  "createdAt": "2026-01-10T08:10:00Z",
  "updatedAt": "2026-07-06T09:15:00Z"
}
```

## nodes
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c40",
  "zoneId": "665f1a2b3c4d5e6f7a8b9c20",
  "gatewayId": "665f1a2b3c4d5e6f7a8b9c30",
  "pipelineType": "GAS",
  "latitude": 23.5204,
  "longitude": 87.3119,
  "firmwareVersion": "1.4.2",
  "batteryLevel": 78.5,
  "signalStrength": -62,
  "status": "ONLINE",
  "installationDate": "2025-11-01T00:00:00Z",
  "lastSeen": "2026-07-06T09:14:50Z",
  "createdAt": "2025-11-01T00:00:00Z",
  "updatedAt": "2026-07-06T09:14:50Z"
}
```

## sensorData (time-series collection)
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c50",
  "nodeId": "665f1a2b3c4d5e6f7a8b9c40",
  "zoneId": "665f1a2b3c4d5e6f7a8b9c20",
  "mq2": 340.2,
  "tgs2602": 210.7,
  "pressure": 4.1,
  "acoustic": 68.3,
  "piezo": 12.4,
  "vibration": 9.8,
  "flame": 0,
  "leakScore": 0.42,
  "leakStatus": "NORMAL",
  "timestamp": "2026-07-06T09:14:50Z"
}
```

## alerts
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c60",
  "nodeId": "665f1a2b3c4d5e6f7a8b9c40",
  "zoneId": "665f1a2b3c4d5e6f7a8b9c20",
  "pipelineType": "GAS",
  "severity": "HIGH",
  "message": "Potential GAS leak detected at node 665f1a2b3c4d5e6f7a8b9c40 (leak score: 0.79)",
  "status": "OPEN",
  "leakScore": 0.79,
  "resolvedBy": null,
  "resolvedAt": null,
  "timestamp": "2026-07-06T09:20:00Z"
}
```

## maintenanceLogs
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c70",
  "nodeId": "665f1a2b3c4d5e6f7a8b9c40",
  "technician": "Rakesh Sharma",
  "problem": "Battery degraded below 20% threshold",
  "actionTaken": "Replaced battery pack, recalibrated MQ2 sensor",
  "status": "COMPLETED",
  "date": "2026-06-15T11:00:00Z",
  "createdAt": "2026-06-15T11:05:00Z",
  "updatedAt": "2026-06-15T13:30:00Z"
}
```

## predictions
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c80",
  "nodeId": "665f1a2b3c4d5e6f7a8b9c40",
  "sensorDataId": "665f1a2b3c4d5e6f7a8b9c50",
  "leakProbability": 0.79,
  "classification": "GAS_LEAK",
  "confidence": 0.91,
  "timestamp": "2026-07-06T09:20:00Z"
}
```

## systemLogs
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c90",
  "level": "WARN",
  "source": "NodeHealthMonitor",
  "message": "Node 665f1a2b3c4d5e6f7a8b9c41 marked OFFLINE due to inactivity",
  "timestamp": "2026-07-06T09:25:00Z"
}
```
