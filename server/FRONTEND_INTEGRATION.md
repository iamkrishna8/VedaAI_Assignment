# VedaAI Backend — Frontend Integration Guide

This document is the **complete reference** for connecting the **Next.js** frontend (or any client) to the VedaAI assignment / question-paper API.

**Backend repo folder:** `server/`  
**Default base URL:** `http://localhost:4000`  
**API prefix:** `/api/v1/assignments`  
**Real-time:** Socket.IO on the same host (no separate port)

---

## Table of contents

1. [Quick start](#quick-start)
2. [Environment & CORS](#environment--cors)
3. [TypeScript types](#typescript-types)
4. [REST API reference](#rest-api-reference)
5. [Recommended user flow](#recommended-user-flow)
6. [WebSocket (real-time generation)](#websocket-real-time-generation)
7. [React integration examples](#react-integration-examples)
8. [UI state machine](#ui-state-machine)
9. [Error handling](#error-handling)
10. [Common mistakes](#common-mistakes)
11. [Vite proxy (optional)](#vite-proxy-optional)
12. [Testing checklist](#testing-checklist)

---

## Quick start

### 1. Install frontend dependencies

```bash
npm install socket.io-client
```

(`fetch` is built into modern browsers; use `axios` if you prefer.)

### 2. Environment variables (frontend `.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=http://localhost:4000
```

### 3. Minimal happy path

```text
1. POST /api/v1/assignments          → create (must include inputText)
2. socket.emit('subscribe:assignment', { assignmentId })
3. POST /api/v1/assignments/:id/generate
4. socket.on('assignment:update')    → progress 0 → 10 → 25 → 70 → 100
5. On status === 'completed'         → use data.generatedPaper in UI
```

**Important:** Creating an assignment alone does **not** generate a paper. You must call **`POST .../generate`** after create.

---

## Environment & CORS

| Variable (backend `.env`) | Purpose |
|---------------------------|---------|
| `PORT` | HTTP + WebSocket port (default `4000`) |
| `CORS_ORIGIN` | Allowed frontend origin, e.g. `http://localhost:3000` (Next.js dev). |

The backend uses `cors()` for REST and Socket.IO CORS for WebSockets. If the browser blocks requests, set `CORS_ORIGIN` to your frontend URL and restart the server.

**No authentication** is implemented yet. All endpoints are open in development.

---

## TypeScript types

Copy these into your frontend (e.g. `src/types/assignment.ts`):

```typescript
export type Difficulty = 'easy' | 'medium' | 'hard';

export type AssignmentStatus =
  | 'pending'
  | 'queued'
  | 'processing'
  | 'completed'
  | 'failed';

export interface Question {
  _id?: string;
  text: string;
  difficulty: Difficulty;
  marks: number;
  type?: string; // e.g. "mcq", "short", "long"
}

export interface Section {
  label: string; // "A", "B", ...
  title?: string;
  questions: Question[];
}

export interface GeneratedPaper {
  sections: Section[];
  generatedAt?: string;
  totalMarks?: number;
}

export interface Assignment {
  _id: string;
  title: string;
  dueDate: string;
  questionTypes: string[];
  totalQuestions: number;
  totalMarks: number;
  instructions: string;
  fileUrl: string;
  inputText: string;
  structuredPrompt?: string;
  status: AssignmentStatus;
  jobId?: string;
  errorMessage?: string;
  progress: number;
  generatedPaper?: GeneratedPaper | null;
  createdAt: string;
  updatedAt: string;
}

/** WebSocket payload — event: assignment:update */
export interface AssignmentUpdatePayload {
  assignmentId: string;
  status: AssignmentStatus;
  progress: number;
  jobId?: string;
  errorMessage?: string;
  hasGeneratedPaper: boolean;
  generatedPaper?: GeneratedPaper | null;
}

/** Standard success wrapper from REST API */
export interface ApiSuccess<T> {
  status: 'success';
  data: T;
  results?: number;
  message?: string;
}

export interface ApiError {
  status: 'fail' | 'error';
  message: string;
  stack?: string; // only in development
}
```

---

## REST API reference

**Base:** `${API_URL}/api/v1/assignments`

All successful responses use:

```json
{ "status": "success", "data": { ... } }
```

Errors use:

```json
{ "status": "fail", "message": "Human-readable error" }
```

### Health check

```http
GET /
```

```json
{
  "message": "VedaAi API is running",
  "baseUrl": "/api/v1",
  "assignments": "/api/v1/assignments",
  "websocket": {
    "url": "http://localhost:4000",
    "subscribe": "subscribe:assignment",
    "event": "assignment:update"
  }
}
```

---

### List assignments

```http
GET /api/v1/assignments
```

**Response `200`:**

```json
{
  "status": "success",
  "results": 2,
  "data": {
    "assignments": [ { "_id": "...", "title": "...", "status": "pending", ... } ]
  }
}
```

Use for dashboard / history screens.

---

### Create assignment

```http
POST /api/v1/assignments
Content-Type: application/json
```

**Body (required fields):**

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `title` | string | yes | |
| `dueDate` | string (ISO date) | yes | e.g. `"2026-06-20"` |
| `totalQuestions` | number | yes | min 1 |
| `totalMarks` | number | yes | min 1 |
| `inputText` | string | strongly recommended | **Required for generation** — topic/syllabus |
| `questionTypes` | string[] | no | e.g. `["mcq", "short"]` |
| `instructions` | string | no | Teacher notes for AI |
| `fileUrl` | string | no | Optional attachment URL |

**Example body:**

```json
{
  "title": "Physics Class 9 - Motion",
  "dueDate": "2026-06-20",
  "questionTypes": ["mcq", "short"],
  "totalQuestions": 5,
  "totalMarks": 20,
  "instructions": "Include Newton laws and numericals",
  "inputText": "Newton laws of motion, force, acceleration — grade 9 CBSE"
}
```

**Response `201`:**

```json
{
  "status": "success",
  "data": {
    "assignment": {
      "_id": "6a155bc20fcb5c0831682ee0",
      "title": "Physics Class 9 - Motion",
      "status": "pending",
      "progress": 0,
      "inputText": "Newton laws...",
      "generatedPaper": null,
      ...
    }
  }
}
```

**Validation errors `400`:** missing `title`, `dueDate`, or invalid `totalQuestions` / `totalMarks`.

---

### Get one assignment

```http
GET /api/v1/assignments/:id
```

**Response `200`:** full assignment including `generatedPaper` when completed.

**`404`:** invalid or unknown id.

---

### Update assignment

```http
PATCH /api/v1/assignments/:id
Content-Type: application/json
```

**Allowed fields:** `title`, `dueDate`, `questionTypes`, `totalQuestions`, `totalMarks`, `instructions`, `fileUrl`, `inputText`, `structuredPrompt`, `generatedPaper`

Send only fields you want to change.

**Response `200`:** updated assignment.

---

### Delete assignment

```http
DELETE /api/v1/assignments/:id
```

**Response `204`:** deleted (body may be empty).

---

### Start paper generation

```http
POST /api/v1/assignments/:id/generate
```

No request body.

**Response `202 Accepted`:**

```json
{
  "status": "success",
  "message": "Generation queued",
  "data": {
    "assignmentId": "6a155bc20fcb5c0831682ee0",
    "jobId": "10",
    "status": "queued"
  }
}
```

**Errors:**

| Code | Message (example) | When |
|------|-------------------|------|
| `400` | `inputText is required to start generation` | Empty `inputText` |
| `404` | `Assignment not found` | Bad id |
| `409` | `Generation already in progress` | Already `queued` or `processing` |

After this call, listen on **WebSocket** (recommended) or poll **GET .../status**.

---

### Get generation status (REST fallback)

```http
GET /api/v1/assignments/:id/status
```

**Response `200`:**

```json
{
  "status": "success",
  "data": {
    "assignmentId": "6a155bc20fcb5c0831682ee0",
    "status": "processing",
    "progress": 70,
    "jobId": "10",
    "errorMessage": null,
    "hasGeneratedPaper": false
  }
}
```

Does **not** include full `generatedPaper` — use WebSocket `completed` event or `GET /:id` for the paper.

---

## Recommended user flow

```mermaid
sequenceDiagram
  participant UI as Frontend
  participant API as REST API
  participant WS as Socket.IO
  participant Worker as Background Worker

  UI->>API: POST /assignments (with inputText)
  API-->>UI: 201 assignment._id
  UI->>WS: subscribe:assignment { assignmentId }
  WS-->>UI: assignment:update (pending)
  UI->>API: POST /assignments/:id/generate
  API-->>UI: 202 queued
  WS-->>UI: assignment:update (queued, progress 0)
  Worker->>WS: assignment:update (processing 10, 25, 70)
  Worker->>WS: assignment:update (completed + generatedPaper)
  UI->>UI: Render paper from generatedPaper
  UI->>WS: unsubscribe:assignment
```

### Screen-by-screen

| Screen | API / WS actions |
|--------|------------------|
| **Create form** | Collect `title`, `dueDate`, `inputText`, marks, question count → `POST /assignments` |
| **Generating** | Subscribe WS → `POST /generate` → show progress bar from `progress` |
| **Result** | On `completed`, render `generatedPaper.sections` |
| **List** | `GET /assignments` |
| **Detail / edit** | `GET /:id`, `PATCH /:id`, `DELETE /:id` |
| **Retry after fail** | Fix `inputText` if needed → `PATCH` → `POST /generate` again (when not `queued`/`processing`) |

---

## WebSocket (real-time generation)

### Connection

```typescript
import { io, Socket } from 'socket.io-client';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'http://localhost:4000';

export const createAssignmentSocket = (): Socket =>
  io(WS_URL, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });
```

### Events

| Direction | Event name | Payload |
|-----------|------------|---------|
| Client → Server | `subscribe:assignment` | `{ assignmentId: string }` |
| Client → Server | `unsubscribe:assignment` | `{ assignmentId: string }` |
| Server → Client | `assignment:update` | `AssignmentUpdatePayload` |
| Server → Client | `assignment:error` | `{ message: string, assignmentId?: string }` |

### Progress timeline (typical)

| Order | `status` | `progress` | Notes |
|-------|----------|------------|--------|
| 1 | `pending` | 0 | On subscribe before generate |
| 2 | `queued` | 0 | After `POST /generate` |
| 3 | `processing` | 10 | Worker started |
| 4 | `processing` | 25 | Prompt built |
| 5 | `processing` | 70 | Gemini responded |
| 6 | `completed` | 100 | `generatedPaper` included in payload |
| — | `failed` | varies | `errorMessage` set |

### When `completed`

The `assignment:update` event includes **`generatedPaper`** — you can render the full paper without calling `GET /:id`.

```typescript
socket.on('assignment:update', (data: AssignmentUpdatePayload) => {
  if (data.status === 'completed' && data.generatedPaper) {
    renderPaper(data.generatedPaper);
    socket.emit('unsubscribe:assignment', { assignmentId: data.assignmentId });
  }
});
```

---

## React integration examples

### API helper (`src/api/assignments.ts`)

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const BASE = `${API_URL}/api/v1/assignments`;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message ?? `Request failed (${res.status})`);
  }
  return json;
}

export const assignmentsApi = {
  list: () => request<{ data: { assignments: Assignment[] } }>(''),

  get: (id: string) =>
    request<{ data: { assignment: Assignment } }>(`/${id}`),

  create: (body: Partial<Assignment>) =>
    request<{ data: { assignment: Assignment } }>('', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  update: (id: string, body: Partial<Assignment>) =>
    request<{ data: { assignment: Assignment } }>(`/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  delete: (id: string) =>
    fetch(`${BASE}/${id}`, { method: 'DELETE' }),

  generate: (id: string) =>
    request<{ data: { assignmentId: string; jobId: string; status: string } }>(
      `/${id}/generate`,
      { method: 'POST' }
    ),

  status: (id: string) =>
    request<{ data: AssignmentUpdatePayload }>(`/${id}/status`),
};
```

### Hook: real-time generation (`src/hooks/useAssignmentGeneration.ts`)

```typescript
import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { assignmentsApi } from '../api/assignments';
import type { AssignmentUpdatePayload, GeneratedPaper } from '../types/assignment';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'http://localhost:4000';

export function useAssignmentGeneration(assignmentId: string | null) {
  const socketRef = useRef<Socket | null>(null);
  const [payload, setPayload] = useState<AssignmentUpdatePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!assignmentId) return;

    const socket = io(WS_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('subscribe:assignment', { assignmentId });
    });

    socket.on('assignment:update', (data: AssignmentUpdatePayload) => {
      setPayload(data);
      setIsGenerating(['queued', 'processing'].includes(data.status));
      if (data.status === 'failed') setError(data.errorMessage ?? 'Generation failed');
      if (data.status === 'completed') setIsGenerating(false);
    });

    socket.on('assignment:error', (err: { message: string }) => {
      setError(err.message);
    });

    return () => {
      socket.emit('unsubscribe:assignment', { assignmentId });
      socket.disconnect();
    };
  }, [assignmentId]);

  const startGeneration = async () => {
    if (!assignmentId) return;
    setError(null);
    setIsGenerating(true);
    await assignmentsApi.generate(assignmentId);
  };

  const paper: GeneratedPaper | null =
    payload?.status === 'completed' ? payload.generatedPaper ?? null : null;

  return {
    status: payload?.status ?? 'pending',
    progress: payload?.progress ?? 0,
    paper,
    error,
    isGenerating,
    startGeneration,
  };
}
```

### Example page usage

```tsx
function GeneratePage() {
  const [assignmentId, setAssignmentId] = useState<string | null>(null);
  const { status, progress, paper, error, isGenerating, startGeneration } =
    useAssignmentGeneration(assignmentId);

  const handleCreate = async (form: CreateFormValues) => {
    const res = await assignmentsApi.create({
      title: form.title,
      dueDate: form.dueDate,
      totalQuestions: form.totalQuestions,
      totalMarks: form.totalMarks,
      questionTypes: form.questionTypes,
      inputText: form.inputText, // do not leave empty
      instructions: form.instructions,
    });
    setAssignmentId(res.data.assignment._id);
  };

  return (
    <div>
      {/* Step 1: form → handleCreate */}
      {assignmentId && (
        <>
          <button onClick={startGeneration} disabled={isGenerating}>
            Generate paper
          </button>
          <progress value={progress} max={100} />
          <p>Status: {status}</p>
          {error && <p className="error">{error}</p>}
          {paper && <PaperView paper={paper} />}
        </>
      )}
    </div>
  );
}
```

### Rendering the paper

```tsx
function PaperView({ paper }: { paper: GeneratedPaper }) {
  return (
    <article>
      <p>Total marks: {paper.totalMarks}</p>
      {paper.sections.map((section) => (
        <section key={section.label}>
          <h2>
            Section {section.label}
            {section.title ? ` — ${section.title}` : ''}
          </h2>
          <ol>
            {section.questions.map((q, i) => (
              <li key={q._id ?? i}>
                <span className={`badge ${q.difficulty}`}>{q.difficulty}</span>
                <span className="marks">[{q.marks} marks]</span>
                {q.type && <span className="type">({q.type})</span>}
                <p>{q.text}</p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </article>
  );
}
```

---

## UI state machine

Map `status` to UI:

| `status` | UI suggestion |
|----------|----------------|
| `pending` | Show “Generate paper” button |
| `queued` | Disable button, show “Queued…” |
| `processing` | Progress bar (`progress` 10–70) |
| `completed` | Show paper; hide spinner |
| `failed` | Show `errorMessage`; allow retry |

**Disable generate when:** `status` is `queued` or `processing` (API returns `409` if clicked anyway).

---

## Error handling

```typescript
try {
  await assignmentsApi.generate(id);
} catch (e) {
  // e.message from API, e.g.:
  // "inputText is required to start generation"
  // "Generation already in progress"
  // "Assignment not found"
}
```

| HTTP | Typical cause |
|------|----------------|
| `400` | Validation / empty `inputText` on generate |
| `404` | Wrong assignment id |
| `409` | Double-click generate while running |
| `502` | AI failed (see `errorMessage` on assignment or WS) |
| `500` | Server error |

On **`failed`** status, read `errorMessage` from WebSocket or `GET /:id` (e.g. Gemini quota).

---

## Common mistakes

| Mistake | Symptom | Fix |
|---------|---------|-----|
| Empty `inputText` | `pending` forever, generate returns `400` | Always send topic/syllabus in create form |
| Only `POST /assignments`, never `/generate` | No `generatedPaper` | Call `POST /:id/generate` after create |
| Polling only, no WebSocket | Slower UX | Use `subscribe:assignment` before generate |
| Subscribe after generate | Miss early events | Subscribe immediately after you have `assignmentId` |
| Expecting paper on create | `generatedPaper` is null | Wait for `completed` |
| Using test data `"No Input"` | Empty fields in DB | Use real `inputText` in forms |

---

## Vite proxy (optional)

Avoid CORS in dev by proxying in `vite.config.ts`:

```typescript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:4000',
        ws: true,
      },
    },
  },
});
```

Then use:

```env
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_WS_URL=
```

And call `/api/v1/assignments` (relative) and `io()` with no URL (same origin).

---

## Testing checklist

Before shipping frontend integration:

- [ ] Backend running: `npm run dev` → `Server is running on port 4000` + `WebSocket server ready`
- [ ] `GET /` returns API info
- [ ] Create assignment with non-empty `inputText`
- [ ] WebSocket connects and receives `assignment:update` on subscribe
- [ ] `POST /generate` returns `202`
- [ ] Progress updates: 0 → 10 → 25 → 70 → 100
- [ ] `completed` includes `generatedPaper.sections`
- [ ] Generate without `inputText` shows `400` error in UI
- [ ] List / get / patch / delete work
- [ ] Optional: run `npx tsx scripts/test-ws-generation.ts` from server folder

---

## Related docs

| File | Purpose |
|------|---------|
| [README.md](./README.md) | Backend setup, env, architecture |
| [FLOW.md](./FLOW.md) | Internal pipeline (worker, Gemini, parser) |

---

## Support

- **REST test:** `powershell -ExecutionPolicy Bypass -File scripts/test-full-api.ps1`
- **WebSocket test:** `npx tsx scripts/test-ws-generation.ts`

Both scripts run from the `server/` directory with the API listening on port `4000`.
