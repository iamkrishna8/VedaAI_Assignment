# VedaAI — AI Assessment Creator

VedaAI helps teachers create exam-ready question papers from syllabus or topic input. The app generates structured questions with an answer key using **Google Gemini**, runs generation asynchronously via **BullMQ + Redis**, and streams progress to the UI with **Socket.IO**.

This repository contains the **Next.js frontend**. The API and worker live in the sibling [`../server`](../server) folder.

---

## Architecture overview

```
┌─────────────────────────────────────────────────────────────────┐
│  Next.js client (this repo) — port 3000                          │
│  • App Router pages (Home, Assignments, Create, Preview, …)      │
│  • Redux Toolkit — create-assignment form state                  │
│  • REST client — lib/api/assignments.ts                          │
│  • Socket.IO hook — useAssignmentGeneration (live job progress)    │
│  • Demo auth — localStorage session (client-only)                │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP + WebSocket
┌────────────────────────────▼────────────────────────────────────┐
│  Express API + worker — ../server — port 4000                    │
│  • REST  /api/v1/assignments                                     │
│  • POST  /:id/generate  → BullMQ job `generate-questions`        │
│  • POST  /:id/pdf       → BullMQ job `generate-pdf` (PDFKit)     │
│  • Socket event `assignment:update` per assignment room            │
└────────────┬───────────────────────────────┬──────────────────────┘
             │                               │
     ┌───────▼────────┐              ┌───────▼────────┐
     │  MongoDB       │              │  Redis (BullMQ) │
     │  assignments   │              │  job queue      │
     └────────────────┘              └────────────────┘
```

### Data flow (generation)

1. Teacher completes the create form → `POST /api/v1/assignments` (status `pending`).
2. Client opens Socket.IO room `assignment:{id}` (`subscribe:assignment`).
3. Client calls `POST /api/v1/assignments/:id/generate` → job enqueued (`queued` → `processing`).
4. Worker builds a structured prompt, calls Gemini, parses JSON into `generatedPaper`, enriches missing `correctAnswer` fields, saves to MongoDB.
5. Worker emits `assignment:update` with progress (10 → 25 → 70 → 85 → 100).
6. Preview page renders the paper; **Download as PDF** calls `POST /:id/pdf` and downloads a server-generated file.

### Frontend structure

| Path | Purpose |
|------|---------|
| `app/` | Routes: `/`, `/login`, `/create`, `/assignments`, `/assignments/[id]`, `/library`, `/groups`, `/toolkit` |
| `components/` | UI by domain (`assignments`, `create`, `paper`, `layout`, `auth`, …) |
| `lib/api/` | Typed REST client |
| `lib/hooks/` | WebSocket generation, recent assignments |
| `lib/store/` | Redux form slice for create wizard |
| `lib/utils/` | Validation, paper layout, answer-key formatting |

### Backend structure

See [`../server/README.md`](../server/README.md) for API tables, env vars, and worker details.  
API/WebSocket contract: [`../server/FRONTEND_INTEGRATION.md`](../server/FRONTEND_INTEGRATION.md).

---

## Approach

| Decision | Rationale |
|----------|-----------|
| **Async generation** | LLM calls are slow; API returns `202` immediately and BullMQ runs work in the background so the UI stays responsive. |
| **Embedded `generatedPaper`** | Parsed, validated question JSON is stored on the assignment document—not raw LLM text—so the preview is stable and answer keys persist. |
| **Socket.IO + polling fallback** | Real-time progress for the active assignment; `get()` polling if the socket disconnects. |
| **Redux for create form only** | Multi-step wizard state is local to creation; list/preview use server data + hooks. |
| **Server-side PDF** | PDF is built in the worker (PDFKit) and returned as a binary download—not browser print. |
| **Demo authentication** | Client-side session for UI flow; no production auth on the API (extend with JWT/session if needed). |

---

## Prerequisites

- **Node.js** 20+
- **MongoDB** (Atlas or local)
- **Redis** (e.g. [Upstash](https://upstash.com)) for BullMQ
- **Google Gemini API key**

---

## Setup instructions

### 1. Backend (`../server`)

```bash
cd ../server
npm install
cp .env.example .env
# Edit .env: MONGO_URI, REDIS_*, GEMINI_API_KEY, CORS_ORIGIN=http://localhost:3000
npm run dev
```

API runs at **http://localhost:4000**.

### 2. Frontend (this folder)

```bash
npm install
cp .env.local.example .env.local
# Defaults point to localhost:4000 — change for production
npm run dev
```

App runs at **http://localhost:3000**.

### 3. Production build

```bash
# Server
cd ../server && npm run build && npm start

# Client
npm run build && npm start
```

Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_WS_URL` to your deployed API origin. Set server `CORS_ORIGIN` to your frontend URL.

### Docker

From the **repository root**:

```bash
cp .env.docker.example .env
# Set GEMINI_API_KEY; optional: adjust NEXT_PUBLIC_* if ports differ
docker compose up --build
```

App: **http://localhost:3000** — the client image is built with `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_WS_URL` (default `http://localhost:4000`).

Build only the client image:

```bash
docker build -t vedaai-client --build-arg NEXT_PUBLIC_API_URL=http://localhost:4000 --build-arg NEXT_PUBLIC_WS_URL=http://localhost:4000 .
```

---

## Environment variables

### Client (`.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | REST base, e.g. `http://localhost:4000` |
| `NEXT_PUBLIC_WS_URL` | Socket.IO origin (usually same as API) |

### Server (`.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | Default `4000` |
| `MONGO_URI` | MongoDB connection string |
| `REDIS_HOST` / `REDIS_PASSWORD` or `REDIS_URL` | BullMQ |
| `GEMINI_API_KEY` | Google Gemini |
| `GEMINI_MODEL` | e.g. `gemini-2.5-flash` |
| `CORS_ORIGIN` | e.g. `http://localhost:3000` |

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |

---

## Key routes

| Route | Description |
|-------|-------------|
| `/` | Home dashboard |
| `/login` | Demo sign-in |
| `/assignments` | Assignment list |
| `/create` | Create wizard |
| `/assignments/[id]` | Preview + generation progress |
| `/library` | Recently viewed / created |
| `/groups` | My Groups (coming soon) |
| `/toolkit` | AI teacher tools hub |

---

## License

Proprietary — company submission.
