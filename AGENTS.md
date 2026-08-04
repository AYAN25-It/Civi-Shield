# CIVI-SHIELD Frontend

This folder is the local React/Vite frontend for CIVI-SHIELD. The production backend for this project is the Spring Boot service in `../civishield-backend/civishield-backend`.

## Local Stack

- Frontend: React 18, TypeScript, Vite, TailwindCSS, Recharts, Leaflet
- Backend: Spring Boot on `http://localhost:8079`
- Database: local MongoDB
- IoT input: WiFi module posts readings to the Spring endpoint `POST /iot/data`

## Commands

```bash
npm install
npm run dev
npm run build
npm run typecheck
npm run test
```

## Notes

- Keep backend calls inside `client/services/api.ts`.
- Keep generated/demo data out of dashboard, analytics, map, nodes, and notifications. These screens should use Spring Boot data.
- Do not add cloud deployment settings here unless the project scope changes.
