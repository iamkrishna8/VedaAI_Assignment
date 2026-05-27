# Complete Paper Creation Flow

Step-by-step guide: what happens when you create and generate a question paper.

**Base URL:** `http://localhost:4000/api/v1`

---

## Overview diagram

```
┌──────────┐    ① POST /assignments     ┌─────────────┐
│  Client  │ ─────────────────────────► │  Controller │──► MongoDB (pending)
└──────────┘                            └─────────────┘
     │
     │    ② POST /assignments/:id/generate
     ▼
┌─────────────┐    ③ BullMQ job         ┌─────────────┐
│  Controller │ ───────────────────────► │    Redis    │
└─────────────┘    status: queued        └──────┬──────┘
     │ 202 + jobId                              │
     │                                           ▼
     │                                    ┌─────────────┐
     │    ④ Worker picks job              │   Worker    │
     │                                    └──────┬──────┘
     │                                           │
     │         ⑤ prompt.service                  │
     │         ⑥ ai.service (Gemini)             │
     │         ⑦ paperParser.service             ▼
     │                                    MongoDB (completed)
     │
     │    ⑧ GET /status or GET /:id
     └──────────────────────────────────► read result
```

---

## Step 1 — Create assignment

**Request**

```http
POST /api/v1/assignments
Content-Type: application/json

{
  "title": "Physics Midterm",
  "dueDate": "2026-06-15",
  "questionTypes": ["mcq", "short"],
  "totalQuestions": 10,
  "totalMarks": 50,
  "instructions": "Answer all sections",
  "inputText": "Newton laws of motion for grade 9"
}
```

**What happens**

| # | Component | Action |
|---|-----------|--------|
| 1 | `assignment.routes.ts` | Routes `POST /` → `createAssignment` |
| 2 | `catchAsync` | Wraps async handler; forwards errors to `errorController` |
| 3 | `assignment.controller.ts` | `parseCreateBody()` validates required fields |
| 4 | `assignment.model.ts` | Mongoose saves document to `assignments` collection |
| 5 | Response | `201` with assignment JSON |

**Database state after step 1**

| Field | Value |
|--------|--------|
| `status` | `pending` |
| `progress` | `0` |
| `generatedPaper` | empty / null |
| `inputText` | stored for later AI prompt |

---

## Step 2 — Start generation (queue job)

**Request**

```http
POST /api/v1/assignments/{assignmentId}/generate
```

**What happens**

| # | Component | Action |
|---|-----------|--------|
| 1 | `assignment.controller.ts` | Loads assignment by ID |
| 2 | Validation | Fails `400` if `inputText` is empty |
| 3 | Validation | Fails `409` if already `queued` or `processing` |
| 4 | `assignment.queue.ts` | `enqueueAssignmentGeneration()` → `assignmentQueue.add('generate-questions')` |
| 5 | Redis | BullMQ stores job payload: `{ assignmentId }` |
| 6 | Controller | Sets `status: queued`, `progress: 0`, saves `jobId` |
| 7 | Response | `202 Accepted` — **no Gemini call in this request** |

**Database state after step 2**

| Field | Value |
|--------|--------|
| `status` | `queued` |
| `jobId` | BullMQ job id (e.g. `"2"`) |

---

## Step 3 — Worker picks up job (background)

**File:** `src/workers/assignment.worker.ts`  
**Trigger:** BullMQ worker listening on queue `assignment-generation`

| # | Action | `status` | `progress` |
|---|--------|----------|------------|
| 1 | Load assignment from MongoDB | `processing` | 10 |
| 2 | Save progress | `processing` | 10 |

---

## Step 4 — Build structured prompt

**File:** `src/services/prompt.service.ts` → `buildStructuredPrompt()`

Combines assignment data into one prompt string:

- Title, due date, question types
- Total questions & marks
- Teacher instructions
- **`inputText`** (topic / syllabus input)

Saves to `assignment.structuredPrompt` in MongoDB.

**Requirement met:** convert input → structured prompt (not raw LLM output).

---

## Step 5 — Call Google Gemini

**File:** `src/services/ai.service.ts` → `generateQuestions()`

| # | Action |
|---|--------|
| 1 | Lazy-load Gemini client with `GEMINI_API_KEY` from `.env` |
| 2 | Model: `GEMINI_MODEL` (default `gemini-2.5-flash`) with fallbacks on 429/503 |
| 3 | `responseMimeType: application/json` — forces JSON reply |
| 4 | System instruction: exam paper generator, no markdown |
| 5 | Returns JSON string (sections, questions, difficulty, marks) |

**On failure:** assignment `status: failed`, `errorMessage` set (quota, invalid key, 503 busy).

---

## Step 6 — Parse & validate AI response

**File:** `src/services/paperParser.service.ts` → `parseGeneratedPaper()`

| # | Action |
|---|--------|
| 1 | `JSON.parse()` the AI response |
| 2 | Map `questionText` → `text` if needed |
| 3 | Normalize `difficulty` → `easy` \| `medium` \| `hard` |
| 4 | Build `sections[]` with `label`, `title`, `questions[]` |
| 5 | Set `generatedAt`, `totalMarks` |

**Requirement met:** do not store raw LLM string — only validated structured object.

---

## Step 7 — Save result

**File:** `assignment.worker.ts`

| Field | Value |
|--------|--------|
| `generatedPaper` | parsed sections + questions |
| `status` | `completed` |
| `progress` | `100` |

Worker logs: `Job {id} completed for assignment {assignmentId}`

---

## Step 8 — Client receives updates (WebSocket)

**Preferred: Socket.IO**

```javascript
import { io } from 'socket.io-client';
const socket = io('http://localhost:4000');

socket.emit('subscribe:assignment', { assignmentId: id });
socket.on('assignment:update', (data) => {
  // data.status, data.progress — updates at 0, 10, 25, 70, 100
  // data.generatedPaper — included when status === 'completed'
});
// Then POST .../generate
```

Progress events: `queued` (0) → `processing` (10, 25, 70) → `completed` (100 + paper).

**Fallback: poll REST**

```http
GET /api/v1/assignments/{id}/status
GET /api/v1/assignments/{id}
```

---

## Status lifecycle

```
pending ──► queued ──► processing ──► completed
                              │
                              └────────► failed
```

| Status | Meaning |
|--------|---------|
| `pending` | Created, generation not started |
| `queued` | Job added to BullMQ |
| `processing` | Worker running (prompt + AI + parse) |
| `completed` | `generatedPaper` saved |
| `failed` | Error in worker (see `errorMessage`) |

---

## Quick test (PowerShell)

```powershell
$base = "http://localhost:4000/api/v1/assignments"
$body = '{"title":"Test Paper","dueDate":"2026-06-15","questionTypes":["mcq"],"totalQuestions":3,"totalMarks":10,"inputText":"Motion and force class 9"}'
$r = Invoke-RestMethod -Uri $base -Method POST -Body $body -ContentType "application/json"
$id = $r.data.assignment._id
Invoke-RestMethod -Uri "$base/$id/generate" -Method POST
Start-Sleep 15
Invoke-RestMethod -Uri "$base/$id/status"
Invoke-RestMethod -Uri "$base/$id"
```

---

## Verified flow test (latest run)

Run: `powershell -ExecutionPolicy Bypass -File scripts/test-full-api.ps1`

| Step | Result |
|------|--------|
| Create assignment | OK — `status: pending` |
| Queue generation | OK — `status: queued`, `jobId` set |
| Worker started | OK — `status: processing`, progress 10% |
| Gemini call | OK — `gemini-2.5-flash`, JSON returned |
| Parse + save | OK — `generatedPaper` with sections/questions |
| Final state | `status: completed`, `hasGeneratedPaper: true` |

**Conclusion:** Full pipeline works: API → BullMQ → worker → prompt → Gemini → parser → MongoDB.

---

## Troubleshooting

| Issue | Cause | Fix |
|--------|--------|-----|
| `GEMINI_API_KEY is not set` | Missing key in `.env` | Get key from https://aistudio.google.com/apikey |
| Gemini 429 / quota | Rate limit or billing | Wait and retry; enable API billing if needed |
| Gemini 503 high demand | Model overloaded | Retries + fallbacks in `ai.service.ts`; try `GEMINI_MODEL=gemini-2.0-flash` |
| Stuck on `queued` | Worker not running or Redis down | Check `Assignment worker started` and `Redis Connected` |
| Empty `generatedPaper` | Generation failed or not run | Check `status` and `errorMessage` |
| Redis `ENOTFOUND` | DNS / wrong host | `REDIS_HOST` = hostname only (no `https://`) |

---

## Related files

| File | Role |
|------|------|
| `src/routes/assignment.routes.ts` | HTTP routes |
| `src/controllers/assignment.controller.ts` | API logic |
| `src/queues/assignment.queue.ts` | BullMQ queue |
| `src/workers/assignment.worker.ts` | Background processor |
| `src/services/prompt.service.ts` | Prompt builder |
| `src/services/ai.service.ts` | Gemini client |
| `src/services/paperParser.service.ts` | JSON → schema |
| `src/socket/assignment.socket.ts` | WebSocket emit on progress |
| `src/models/assignment.model.ts` | MongoDB schema |

See also: [README.md](./README.md) for setup and architecture.
