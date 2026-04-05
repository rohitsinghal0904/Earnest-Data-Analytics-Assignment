# Task tracker — Earnest Data Analytics

Full-stack task management app: a **Next.js** frontend with JWT-based auth and a **Node.js / Express** API backed by **SQLite** (TypeORM).

## Tech stack

| Layer    | Technologies                                      |
| -------- | ------------------------------------------------- |
| Frontend | Next.js 15, React 19, Tailwind CSS 4, TypeScript |
| Backend  | Express, TypeORM, Zod, bcrypt, jsonwebtoken       |
| Data     | SQLite (`better-sqlite3`)                         |

## Repository layout

```
.
├── backend/     # REST API (port 4000 by default)
└── web/         # Next.js app (port 3000 by default)
```

## Prerequisites

- [Node.js](https://nodejs.org/) 20+ recommended  
- npm (comes with Node)

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set JWT_ACCESS_SECRET (at least 32 characters) and optional CORS_ORIGIN
npm install
npm run dev
```

The API listens on `http://localhost:4000` (or the `PORT` you set). SQLite creates `dev.db` on first run when the app starts.

### 2. Frontend

In a second terminal:

```bash
cd web
cp .env.local.example .env.local
# Ensure NEXT_PUBLIC_API_URL matches your API (default http://localhost:4000)
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production builds

```bash
# API
cd backend && npm run build && npm start

# Web
cd web && npm run build && npm start
```

## Environment variables

**Backend** (`backend/.env` — see `backend/.env.example`):

| Variable                 | Description                          |
| ------------------------ | ------------------------------------ |
| `DATABASE_URL`           | SQLite file URL (e.g. `file:./dev.db`) |
| `JWT_ACCESS_SECRET`      | Secret for access tokens (long, random) |
| `JWT_ACCESS_EXPIRES_IN`  | Access token lifetime (e.g. `15m`)   |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime (e.g. `7d`)   |
| `PORT`                   | API port                             |
| `CORS_ORIGIN`            | Allowed browser origin (e.g. `http://localhost:3000`) |

**Frontend** (`web/.env.local` — see `web/.env.local.example`):

| Variable               | Description        |
| ---------------------- | ------------------ |
| `NEXT_PUBLIC_API_URL`  | Base URL of the API |

## Features

- User registration and login  
- Access + refresh tokens  
- Task CRUD with status and filtering on the dashboard  

## GitHub repository

- **Owner:** [rohitsinghal0904](https://github.com/rohitsinghal0904)  
- **Repository title:** Earnest Data Analytics Assignment  
- **Repository:** [rohitsinghal0904/Earnest-Data-Analytics-Assignment](https://github.com/rohitsinghal0904/Earnest-Data-Analytics-Assignment)

GitHub shows the repo name with hyphens; the clone URL uses the same casing as on GitHub.

### Push to this repo

From this project root:

```bash
git remote add origin https://github.com/rohitsinghal0904/Earnest-Data-Analytics-Assignment.git
git branch -M main
git push -u origin main
```

If `origin` already exists:

```bash
git remote set-url origin https://github.com/rohitsinghal0904/Earnest-Data-Analytics-Assignment.git
git push -u origin main
```

### Secrets

Do not commit `.env`, `.env.local`, or `*.db`. They are listed in `.gitignore`. Use `.env.example` / `.env.local.example` as templates.

---

Submitted for **Earnest Data Analytics**.
