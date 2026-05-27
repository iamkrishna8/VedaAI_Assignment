# VedaAI — Backend Server

Production-oriented Node.js API for AI-powered exam paper generation. Teachers submit syllabus input; the system builds a structured prompt, generates questions via **Google Gemini**, parses and stores a validated paper in **MongoDB**, and pushes live progress over **Socket.IO**.

| Doc | Audience |
|-----|----------|
| **This file** | Architecture, setup, production checklist |
| [FRONTEND_INTEGRATION.md](./FRONTEND_INTEGRATION.md) | REST + WebSocket client integration |
| [FLOW.md](./FLOW.md) | Step-by-step generation pipeline |

---

## Architecture overview

```
                    ┌─────────────────────────────────────────┐
                    │        Client (Next.js)                │
                    │  REST + Socket.IO (subscribe:assignment)│
                    └───────────────┬─────────────────────────┘
                                    │ HTTP / WS
                    ┌───────────────▼─────────────────────────┐
                    │  Express 5  (src/app.ts)                 │
                    │  • CORS, JSON                            │
                    │  • assignment.routes → controller        │
                    │  • Global error handler                  │
                    └───────┬─────────────────┬───────────────┘
                            │                 │
              ┌─────────────▼─────┐   ┌───────▼────────┐
              │  MongoDB          │   │  BullMQ Queue   │
              │  assignments      │   │  (Redis)        │
              └─────────────▲─────┘   └───────┬────────┘
                            │                 │
              ┌─────────────┴─────────────────▼────────────┐
              │  assignment.worker.ts                       │
              │  1. prompt.service   → structuredPrompt     │
              │  2. ai.service       → Gemini JSON          │
              │  3. paperParser      → generatedPaper       │
              │  4. answerEnrichment → correctAnswer fill   │
              │  5. socket emit      → real-time progress   │
              │  (optional) pdf.service → PDF export job    │
              └────────────────────────────────────────────┘
```

### Design principles (clean code)

| Principle | How it is applied |
|-----------|-------------------|
| **Single responsibility** | Controllers = HTTP; services = AI/parse/PDF; worker = orchestration; socket = real-time only |
| **No raw LLM in API** | Gemini output is parsed once; only `generatedPaper` is stored and sent to clients |
| **Async by default** | `POST /generate` returns `202` immediately; heavy work runs in BullMQ |
| **Fail fast** | `validateEnv()` on boot; operational errors via `AppError` |
| **Thin routes** | Routes only map paths → controller handlers |
| **Typed boundaries** | `assignment.types.ts`, `socket.types.ts`, `environment.d.ts` |

### Layer responsibilities

| Layer | Path | Role |
|-------|------|------|
| Entry | `src/server.ts` | HTTP server, MongoDB, Redis, worker, Socket.IO |
| HTTP | `src/app.ts`, `routes/`, `controllers/` | REST API |
| Domain | `services/` | Prompt, Gemini, parse, enrich answers, PDF |
| Jobs | `queues/`, `workers/` | Background generation & PDF export |
| Data | `models/` | Mongoose schema (`assignments` collection) |
| Real-time | `socket/` | Room per assignment, `assignment:update` events |

---

## Tech stack

| Component | Technology |
|-----------|------------|
| Runtime | Node.js 20+ |
| Language | TypeScript |
| HTTP | Express 5 |
| Database | MongoDB (Mongoose) |
| Queue | BullMQ + Redis (ioredis, Upstash-compatible) |
| AI | Google Gemini (`@google/generative-ai`) |
| Real-time | Socket.IO |
| PDF | PDFKit |

---

## Setup instructions

### Prerequisites

- Node.js 20+
- MongoDB Atlas (or local MongoDB)
- Redis (e.g. [Upstash](https://upstash.com))
- [Gemini API key](https://aistudio.google.com/apikey)

### 1. Install

```bash
cd server
npm install
```

### 2. Environment

Copy the example file and fill in values:

```bash
cp .env.example .env
```

Required variables:

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `REDIS_HOST` + `REDIS_PASSWORD` | Or `REDIS_URL` for Upstash |
| `GEMINI_API_KEY` | Gemini API key |
| `PORT` | Default `4000` |
| `CORS_ORIGIN` | Frontend URL, e.g. `http://localhost:3000` |

`REDIS_HOST` must be **hostname only** (no `https://`).

### 3. Run (development)

```bash
npm run dev
```

Expected logs:

```
Redis Connected
MongoDB Connected: ...
Assignment worker started
WebSocket server ready (subscribe:assignment)
Server is running on port 4000
```

### 4. Run (production)

```bash
npm run build
NODE_ENV=production npm start
```

### 5. Verify

```bash
# REST + generation
powershell -ExecutionPolicy Bypass -File scripts/test-full-api.ps1

# WebSocket flow
npx tsx scripts/test-ws-generation.ts
```

### Docker

From the **repository root** (runs MongoDB + Redis + server + client):

```bash
cp .env.docker.example .env
# Set GEMINI_API_KEY in .env
docker compose up --build
```

API: **http://localhost:4000** — uses `MONGO_URI=mongodb://mongo:27017/vedaai` and `REDIS_URL=redis://redis:6379` inside the stack.

Build only the server image:

```bash
docker build -t vedaai-server .
```

---

## API summary

**Base:** `http://localhost:4000/api/v1/assignments`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Health + API info |
| `GET` | `/assignments` | List all |
| `POST` | `/assignments` | Create (include `inputText`) |
| `GET` | `/assignments/:id` | Get one (+ paper when done) |
| `PATCH` | `/assignments/:id` | Update metadata |
| `DELETE` | `/assignments/:id` | Delete |
| `GET` | `/assignments/:id/status` | Status snapshot (fallback) |
| `POST` | `/assignments/:id/generate` | Queue AI generation (`202`) |
| `POST` | `/assignments/:id/enrich-answers` | Fill missing `correctAnswer` |
| `POST` | `/assignments/:id/pdf` | Generate & download PDF |

Full request/response shapes: **[FRONTEND_INTEGRATION.md](./FRONTEND_INTEGRATION.md)**

### Generation flow (client)

1. `POST /assignments` with non-empty `inputText`
2. Socket: `subscribe:assignment` → `{ assignmentId }`
3. `POST /assignments/:id/generate`
4. Listen for `assignment:update` (progress `0 → 10 → 25 → 70 → 85 → 100`)
5. On `completed`, use `generatedPaper` from the WebSocket payload

---

## Approach

1. **Structured prompt** — `inputText` and assignment constraints are combined in `prompt.service.ts` (not sent raw to the client).
2. **Schema-constrained AI** — Gemini returns JSON with required `correctAnswer` per question (`ai.service.ts`).
3. **Parse & normalize** — `paperParser.service.ts` maps AI fields to a stable schema; invalid JSON fails the job with `errorMessage`.
4. **Answer enrichment** — If any `correctAnswer` is missing, a focused Gemini call fills gaps (`answerEnrichment.service.ts`).
5. **Persist once** — `generatedPaper` is embedded on the assignment document (no separate `papers` collection).
6. **Notify in real time** — Worker emits Socket.IO events; clients avoid polling.
7. **PDF on demand** — Separate BullMQ job `generate-pdf`; binary returned from `POST /:id/pdf`.

---

## Project structure

```
server/
├── src/
│   ├── server.ts              # Bootstrap
│   ├── app.ts                 # Express app
│   ├── env.ts                 # Load .env once
│   ├── config/
│   │   ├── db.ts              # MongoDB
│   │   ├── redis.ts           # Redis (BullMQ)
│   │   └── validateEnv.ts     # Startup checks
│   ├── constants/api.ts
│   ├── controllers/
│   │   ├── assignment.controller.ts
│   │   └── errorController.ts
│   ├── routes/assignment.routes.ts
│   ├── models/assignment.model.ts
│   ├── queues/assignment.queue.ts
│   ├── workers/assignment.worker.ts
│   ├── services/
│   │   ├── prompt.service.ts
│   │   ├── ai.service.ts
│   │   ├── paperParser.service.ts
│   │   ├── answerEnrichment.service.ts
│   │   └── pdf.service.ts
│   ├── socket/assignment.socket.ts
│   ├── types/
│   └── utils/
│       ├── appError.ts
│       ├── catchAsync.ts
│       └── parseAiJson.ts
├── scripts/
│   ├── test-full-api.ps1
│   └── test-ws-generation.ts
├── .env.example
├── FRONTEND_INTEGRATION.md
├── FLOW.md
└── package.json
```

---

## Production readiness checklist

### Ready today

- [x] TypeScript build (`npm run build`)
- [x] Env validation at startup
- [x] Structured error responses (`AppError` + global handler)
- [x] Background jobs with retries (BullMQ)
- [x] CORS configuration
- [x] No raw LLM responses exposed
- [x] WebSocket progress + completed paper payload
- [x] Gemini model fallback on 429/503

### Before public production

- [ ] **Authentication** — JWT or session (handlers removed until implemented)
- [ ] **Rate limiting** — e.g. `express-rate-limit` on `/generate`
- [ ] **Request validation** — Zod/Joi for POST/PATCH bodies
- [ ] **HTTPS** — reverse proxy (Nginx, Cloudflare, Render, Railway)
- [ ] **Secrets** — managed env (not committed `.env`)
- [ ] **PDF storage** — stream PDF instead of storing large `pdfBase64` on document (optional S3)
- [ ] **Logging** — structured logs (Pino/Winston)
- [ ] **Health checks** — `/health` for load balancers
- [ ] **Process manager** — PM2 or container orchestration
- [ ] **MongoDB indexes** — `status`, `createdAt` if list grows large

### Recommended deployment

| Service | Suggestion |
|---------|------------|
| API | Railway, Render, Fly.io, AWS ECS |
| MongoDB | MongoDB Atlas |
| Redis | Upstash |
| Frontend | Vercel/Netlify with `CORS_ORIGIN` set |

Set `NODE_ENV=production` so error responses hide stack traces.

---

## Data model (summary)

Single collection: **`assignments`**

Key fields: `inputText`, `status`, `progress`, `generatedPaper` (sections → questions with `text`, `difficulty`, `marks`, `correctAnswer`), optional `pdfBase64`.

Status lifecycle: `pending` → `queued` → `processing` → `completed` | `failed`

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Nodemon + tsx (development) |
| `npm run build` | Compile to `dist/` |
| `npm start` | Run compiled `dist/server.js` |

---

## License

Proprietary — company submission.
