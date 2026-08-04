# CIVI-SHIELD Backend

Local Spring Boot backend for a smart water leakage monitoring system.

## Local Architecture

- Frontend: React/Vite at `http://localhost:5173`
- Backend: Spring Boot at `http://localhost:8079`
- Database: local MongoDB at `mongodb://localhost:27017/civishield`
- IoT input: WiFi module posts JSON to `POST /iot/data`
- Real-time updates: Spring WebSocket topics for alerts, node status, sensor data, and dashboard updates

No cloud deployment is required for the local project demo.

## Run Locally

Start MongoDB first, then run:

```bash
mvn spring-boot:run
```

Useful URLs:

- Health: `http://localhost:8079/actuator/health`
- Swagger: `http://localhost:8079/swagger-ui.html`
- WiFi IoT ingestion: `POST http://localhost:8079/iot/data`

## WiFi Module Payload

Use this JSON shape from ESP8266, ESP32, NodeMCU, or any WiFi module:

```json
{
  "nodeId": "NODE-001",
  "flowRate": 73.6,
  "pressure": 64.9,
  "soundLevel": 96.6,
  "piezo": 2104,
  "vibration": 2.9,
  "operationalHours": 3380,
  "latitude": 25.1626,
  "longitude": 55.2380,
  "batteryLevel": 94,
  "signalStrength": -47
}
```

The node must already exist in the app. Add it from the frontend Settings page first.

## Demo Flow

1. Register or login as admin.
2. Add a node from Settings.
3. Send WiFi module JSON to `/iot/data`.
4. Dashboard, Nodes, Map, Analytics, notifications, and export summary update from the same local backend data.
