# Track A — task tracker

Full-stack task management: a **Next.js** frontend with JWT auth (access + refresh) and a **Node.js / Express** API backed by **SQLite** via **TypeORM**. The landing app name in the UI is **Track A**.

## Tech stack

| Layer    | Technologies |
| -------- | ------------ |
| Frontend | Next.js 15.5, React 19.1, Tailwind CSS 4, TypeScript, Turbopack (`next dev` / `next build`), Sonner (toasts) |
| Backend  | Express 4, TypeORM 0.3, Zod, bcrypt, jsonwebtoken, `tsx` for dev |
| Data     | SQLite (`better-sqlite3`) |

## Repository layout

```
.
├── backend/     # REST API (default port 4000)
└── web/         # Next.js app (default port 3000)
```

## Prerequisites

- [Node.js](https://nodejs.org/) 20+ recommended  
- npm (bundled with Node)

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`: set `JWT_ACCESS_SECRET` to at least **32 characters** (enforced at startup). Adjust `CORS_ORIGIN` if the web app runs on another origin.

```bash
npm install
npm run dev
```

The API listens on `http://localhost:4000` (or `PORT`). SQLite creates `dev.db` on first run when the server starts.

### 2. Frontend

In a second terminal:

```bash
cd web
cp .env.local.example .env.local
```

Set `NEXT_PUBLIC_API_URL` to your API base URL (default `http://localhost:4000`).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production builds

```bash
cd backend && npm run build && npm start
cd web && npm run build && npm start
```

## Environment variables

**Backend** (`backend/.env` — template: `backend/.env.example`):

| Variable | Description |
| -------- | ----------- |
| `DATABASE_URL` | SQLite URL, e.g. `file:./dev.db` |
| `JWT_ACCESS_SECRET` | Signing secret for access tokens (minimum 32 characters) |
| `JWT_ACCESS_EXPIRES_IN` | Access token TTL (default `15m`) |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL (default `7d`) |
| `PORT` | API port |
| `CORS_ORIGIN` | Allowed browser origin (e.g. `http://localhost:3000`); `credentials: true` is used |

**Frontend** (`web/.env.local` — template: `web/.env.local.example`):

| Variable | Description |
| -------- | ----------- |
| `NEXT_PUBLIC_API_URL` | API base URL (no trailing slash required; the client normalizes it) |

## HTTP API (summary)

Base URL: same as `NEXT_PUBLIC_API_URL` / your `PORT`.

| Method & path | Auth | Description |
| ------------- | ---- | ----------- |
| `GET /health` | No | `{ ok: true }` |
| `POST /auth/register` | No | Body: `{ email, password }` (password ≥ 8 chars). Returns user + tokens. |
| `POST /auth/login` | No | Same body; returns user + tokens. |
| `POST /auth/refresh` | No | Body: `{ refreshToken }`; rotates refresh, returns new tokens. |
| `POST /auth/logout` | No | Body: `{ refreshToken }`; revokes refresh token (`204`). |
| `GET /tasks` | Bearer access | Query: `page`, `limit` (max 100), optional `status`, optional `search` (title substring, case-insensitive). Paginated list. |
| `POST /tasks` | Bearer access | Create task; optional `status` (`pending`, `in_progress`, `completed`). |
| `GET /tasks/:id` | Bearer access | Single task (scoped to user). |
| `PATCH /tasks/:id` | Bearer access | Partial update. |
| `DELETE /tasks/:id` | Bearer access | Delete task. |

Task `status` values in JSON match: `pending`, `in_progress`, `completed`.

## Features

- Register and login with email/password; JWT access token + stored refresh token (rotation on refresh).  
- Logout revokes the refresh token server-side.  
- Task CRUD scoped per user.  
- Dashboard: list with pagination, filter by status, search by title.  
- Protected routes on the web app; API uses `Authorization: Bearer <accessToken>`.

## Scripts

| Location | Command | Purpose |
| -------- | ------- | ------- |
| `backend` | `npm run dev` | Watch mode with `tsx` |
| `backend` | `npm run build` / `npm start` | Compile with `tsc`, run `dist/index.js` |
| `web` | `npm run dev` | Next.js dev with Turbopack |
| `web` | `npm run build` / `npm start` | Production build and server |
| `web` | `npm run lint` | ESLint |

## Security & git

Do not commit `.env`, `.env.local`, or `*.db`. They are ignored via the root `.gitignore`. Use `.env.example` and `web/.env.local.example` as templates.
