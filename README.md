# VedaAI — AI Assessment Creator

Full-stack MERN application for teachers: submit syllabus or topic input, generate structured exam papers with an answer key via **Google Gemini**, track progress in real time with **Socket.IO**, and export PDFs.

| Folder | Role | Documentation |
|--------|------|----------------|
| [`client/`](./client/) | Next.js 16 frontend | [client/README.md](./client/README.md) |
| [`server/`](./server/) | Express 5 API + BullMQ worker | [server/README.md](./server/README.md) |

Additional server docs: [FRONTEND_INTEGRATION.md](./server/FRONTEND_INTEGRATION.md) · [FLOW.md](./server/FLOW.md)

---

## Architecture overview

```
┌──────────────────────────────────────────────────────────────────┐
│  Client (Next.js) — port 3000                                    │
│  Redux create wizard · REST · Socket.IO (assignment:update)       │
└────────────────────────────┬─────────────────────────────────────┘
                             │ HTTP / WebSocket
┌────────────────────────────▼─────────────────────────────────────┐
│  Server (Express 5) — port 4000                                   │
│  REST /api/v1/assignments · BullMQ jobs · Socket.IO rooms         │
└────────────┬───────────────────────────────┬─────────────────────┘
             │                               │
     ┌───────▼────────┐              ┌───────▼────────┐
     │  MongoDB       │              │  Redis (BullMQ) │
     │  assignments   │              │  job queue      │
     └────────────────┘              └─────────────────┘
```

### Generation pipeline

1. `POST /assignments` — create assignment with `inputText` (status `pending`).
2. Client subscribes via Socket.IO (`subscribe:assignment`).
3. `POST /assignments/:id/generate` — enqueues BullMQ job (`202`).
4. Worker: structured prompt → Gemini JSON → parse → enrich `correctAnswer` → save `generatedPaper`.
5. Worker emits `assignment:update` (progress 10 → 100).
6. Optional: `POST /assignments/:id/pdf` — server-generated PDF download.

---

## Approach

| Layer | Decision |
|-------|----------|
| **Async jobs** | LLM work runs in BullMQ so the API stays fast (`202` on generate). |
| **Structured storage** | Only parsed `generatedPaper` is persisted—not raw LLM output. |
| **Real-time UX** | Socket.IO for progress; REST polling as fallback. |
| **Clean separation** | Controllers (HTTP), services (AI/PDF), worker (orchestration), socket (events). |
| **Env validation** | Server fails fast at boot if `MONGO_URI`, Redis, or `GEMINI_API_KEY` is missing. |
| **Demo auth** | Client-only session for UI; API has no production auth yet (see server checklist). |

---

## Quick start (local development)

### Prerequisites

- Node.js 20+
- MongoDB (Atlas or local)
- Redis (e.g. [Upstash](https://upstash.com))
- [Gemini API key](https://aistudio.google.com/apikey)

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
# Edit .env — see server/README.md
npm run dev
```

API: **http://localhost:4000**

### 2. Frontend

```bash
cd client
npm install
cp .env.local.example .env.local
npm run dev
```

App: **http://localhost:3000**

---

## Docker (recommended for demos / local full stack)

Runs **MongoDB**, **Redis**, **server**, and **client** together.

### 1. Configure

```bash
cp .env.docker.example .env
# Set GEMINI_API_KEY in .env
```

### 2. Start

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| API | http://localhost:4000 |

### 3. Stop

```bash
docker compose down
```

To remove MongoDB data: `docker compose down -v`

Details: [server/README.md#docker](./server/README.md) · [client/README.md#docker](./client/README.md)

---

## Production checklist

### Ready

- [x] TypeScript on server and client
- [x] Per-folder README (architecture, setup, approach)
- [x] `.env.example` / `.env.local.example`
- [x] Docker Compose for full local stack
- [x] Background jobs, CORS, structured errors

### Before public deploy

- [ ] Authentication (JWT/session) on API
- [ ] Rate limiting on `/generate`
- [ ] HTTPS + managed secrets (not committed `.env`)
- [ ] Hosted MongoDB Atlas + Redis (Upstash) instead of container DBs
- [ ] Set `CORS_ORIGIN`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL` to production URLs

See [server/README.md](./server/README.md) for the full production checklist.

---

## Repository layout

```
Veda_assignment/
├── README.md                 # This file
├── docker-compose.yml
├── .env.docker.example
├── client/                   # Next.js app
│   ├── README.md
│   └── Dockerfile
└── server/                   # Express API + worker
    ├── README.md
    ├── FRONTEND_INTEGRATION.md
    ├── FLOW.md
    └── Dockerfile
```

---

## License

Proprietary — company submission. All rights reserved unless your organization specifies otherwise.
