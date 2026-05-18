# CPUT Shuttle – Developer Guide

This project is a React + TypeScript single‑page app (SPA) powered by Vite, with an Express REST API.

## Stack
- Frontend: React 18, TypeScript, Vite, React Router 6, Tailwind CSS, shadcn/ui, TanStack Query
- Backend: Express 5 (Node.js) mounted in dev via Vite middleware; built server for production
- Tooling: pnpm, SWC, Vitest, Prettier, Lucide, Sonner

## Prerequisites
- Node.js 18 or newer (v18.x or v20.x)
- Package manager: pnpm (recommended) or npm
  - pnpm setup: `corepack enable` then `corepack prepare pnpm@10.14.0 --activate`

## Run locally (port 8080)
Vite dev server is already configured to port 8080 in `vite.config.ts`.

1) Install dependencies
- pnpm: `pnpm install`
- npm: `npm install`

2) Start the dev server
- pnpm: `pnpm dev`
- npm: `npm run dev`

3) Open the app
- http://localhost:8080

Notes
- API is served by the same origin in dev, so `/api/...` works out of the box.
- Dev sessions use in‑memory tokens; re‑login after restarts/hot‑reloads.

## Verify API
- Ping: http://localhost:8080/api/ping → `{ "message": "ping" }`
- Auth (requires Authorization header): http://localhost:8080/api/auth/me
- Routes: http://localhost:8080/routes

## Demo accounts (local testing)
- Admin: `215019687@mycput.ac.za` / `CPUTdemo!2025`
- Student: `student@example.com` / `Student@123`

## Project structure (high level)
- `client/` – React SPA code
- `server/` – Express routes and server setup
- `shared/` – Shared types
- `dist/` – Build outputs (`pnpm build`)

## Production build and run (Node server)
1) Build SPA and server
- pnpm: `pnpm build`
- npm: `npm run build`

2) Start the built server
- pnpm: `pnpm start`
- npm: `npm start`
- Default port: `3000` (override with `PORT=8080 pnpm start`)

3) Open
- http://localhost:3000 (or the port you set)

The built server serves `dist/spa` and handles API routes.

## Deployment (optional)
- Netlify: [Open MCP popover](#open-mcp-popover) and connect Netlify, then deploy.
- Vercel: [Open MCP popover](#open-mcp-popover) and connect Vercel, then deploy.

## API overview (demo)
- Auth
  - `POST /api/auth/login` – { email, password }
  - `GET  /api/auth/me` – current user (requires `Authorization: Bearer <token>`)
  - `PUT  /api/auth/me` – update profile (name, phone, address, avatarUrl)
  - `POST /api/auth/logout`
- Signup (per spec, not under `/api`):
  - `POST /auth/signup`
- Dashboard
  - `GET  /api/dashboard` – summary
- Routes
  - `GET  /routes`
  - `GET  /routes/:id`
  - `GET  /routes/:id/schedules`
  - `GET  /routes/schedules`
- Map
  - `GET  /map/routes`
- Notifications
  - `GET  /notifications`
  - `PATCH /notifications/:id/status` – body: `{ status: "read" | "unread" }`
- Misc
  - `GET  /api/ping` – `{ message: PING_MESSAGE || "ping" }`

## Troubleshooting
- Port 8080 already in use: stop the other process or change the port in `vite.config.ts`.
- 401 Unauthorized after changes: dev sessions are in‑memory; log in again after restarts/hot‑reloads.
- Notifications badge not updating: Dashboard listens for `notifications:updated` events; refresh if needed.

## Scripts
- `pnpm dev` – Vite dev server with Express (port 8080)
- `pnpm build` – Build SPA and server
- `pnpm start` – Run the built server
- `pnpm test` – Run unit tests (Vitest)
- `pnpm typecheck` – TypeScript type checking
- `pnpm format.fix` – Prettier formatting
