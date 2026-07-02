# Full-Stack Calculator

A calculator whose arithmetic is computed by a stateless **Go REST microservice**, with a
**React + TypeScript** frontend that runs two ways from a *single build*:

- a **native desktop app** (Electron) with custom frameless window chrome, and
- a **browser SPA** served by nginx so the whole system runs with one Docker command.

The backend is the single source of truth for calculation and validation; the frontend never
computes an answer locally.

---

## Table of contents

- [Architecture](#architecture)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Quick start (Docker)](#quick-start-docker)
- [Local development](#local-development)
- [API reference](#api-reference)
- [Testing & coverage](#testing--coverage)
- [Project structure](#project-structure)
- [Design decisions & assumptions](#design-decisions--assumptions)
- [Development process](#development-process)

---

## Architecture

The same React/Vite bundle powers both runtimes. In Docker, nginx serves that bundle and
reverse-proxies `/api` to the Go service, so the browser sees a single same-origin host (no
CORS). The Electron desktop app loads the same bundle and talks to the backend directly.

```mermaid
flowchart TD
    User(["User"])

    subgraph Frontend["Frontend — one React + TypeScript codebase"]
        direction TB
        React["React SPA<br/>(TitleBar · Display · Keypad)<br/>useCalculator + typed API client"]
        Electron["Electron shell<br/>frame:false + preload bridge<br/>(minimize / maximize / close)"]
        Nginx["nginx<br/>serves SPA · proxies /api"]
    end

    subgraph Backend["Backend — Go REST microservice (stateless)"]
        direction TB
        API["api layer<br/>router · handler · middleware<br/>(CORS · recover · JSON)"]
        Calc["Calculator<br/>validates arity · finite operands/result"]
        Registry["Operation registry<br/>(Open-Closed dispatch)"]
        Ops["Operations<br/>add · subtract · multiply · divide<br/>power · sqrt · percentage"]
    end

    User -->|desktop| Electron
    User -->|browser| Nginx
    Electron -->|renders| React
    Nginx -->|serves| React
    React -->|"POST /api/v1/calculate"| API
    Nginx -->|"proxy /api → :8000"| API
    API --> Calc --> Registry --> Ops
    Ops -->|result or DomainError| API
    API -->|JSON| React
```

### Request flow (happy path)

```mermaid
sequenceDiagram
    participant U as User
    participant R as React (useCalculator)
    participant B as Go API
    participant C as Calculator
    U->>R: taps 7 × 6 =
    R->>B: POST /api/v1/calculate {operation:"multiply", operands:[7,6]}
    B->>C: Calculate("multiply", [7,6])
    C-->>B: 42
    B-->>R: 200 {result: 42}
    R-->>U: displays 42
```

---

## Features

- **Operations**: addition, subtraction, multiplication, division, **exponentiation**,
  **square root**, **percentage** (all "optional" operations implemented).
- **Robust validation & errors**: division by zero, √ of a negative, non-finite results,
  wrong operand counts, malformed JSON, unknown operations — all return a structured JSON
  error and never crash either layer.
- **Custom desktop chrome**: frameless Electron window with app-owned minimize / maximize /
  close buttons and a draggable title bar (inspired by the `hunt_analyzer` project).
- **Responsive UI** with basic mobile support in the browser.
- **One-command Docker run** for evaluators.
- **Unit tests + coverage** on both layers.

---

## Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| Backend | Go 1.22, stdlib `net/http` (1.22 `ServeMux`) | Zero third-party deps; idiomatic; enough for a 2-route service |
| Frontend | React 18 + TypeScript, Vite 5, Tailwind | Fast, typed, single build for web + desktop |
| Desktop | Electron 32 (custom frameless chrome) | Native shell over the same React build |
| Serving | nginx (Docker) | Serves SPA + same-origin API proxy |
| Tests | Go `testing` + `httptest`; Vitest + React Testing Library | Table-driven backend; behavior-level frontend |

---

## Quick start (Docker)

Requires Docker (with Compose v2). From the repository root:

```bash
docker compose up --build
```

Then open <http://localhost:8080>.

- The **UI** is served on `:8080`.
- The **API** is also exposed directly on `:8000` for the curl examples below.
- The frontend waits for the backend's healthcheck before starting.

Stop with `Ctrl-C`, then `docker compose down`.

---

## Local development

Prerequisites: **Go 1.22+**, **Node 20+** (npm).

### Backend

```bash
cd backend
go run ./cmd/server          # listens on :8000  (override with PORT=xxxx)
```

### Frontend — browser

```bash
cd frontend
npm ci
npm run dev                  # Vite dev server on :5173, proxies /api → :8000
```

Open <http://localhost:5173>.

### Frontend — Electron desktop

```bash
cd frontend
npm install                  # first run downloads the Electron binary
npm run electron:dev         # Vite + Electron with custom frameless chrome
```

`npm run electron:start` builds the SPA and runs it in Electron from disk (start the backend
first; the desktop build defaults to `http://localhost:8000/api/v1`).

---

## API reference

Base URL: `/api/v1` (relative behind the nginx proxy; `http://localhost:8000/api/v1` direct).

### `POST /calculate`

Request body:

```json
{ "operation": "divide", "operands": [10, 4] }
```

Success `200`:

```json
{ "operation": "divide", "operands": [10, 4], "result": 2.5 }
```

Error `400` (structured):

```json
{ "error": { "code": "DIVIDE_BY_ZERO", "message": "Cannot divide by zero" } }
```

#### Operations

| Operation    | Arity | Meaning            | Example operands | Result |
|--------------|-------|--------------------|------------------|--------|
| `add`        | 2     | a + b              | `[12, 8]`        | `20`   |
| `subtract`   | 2     | a − b              | `[10, 4]`        | `6`    |
| `multiply`   | 2     | a × b              | `[7, 6]`         | `42`   |
| `divide`     | 2     | a ÷ b (b ≠ 0)      | `[9, 4]`         | `2.25` |
| `power`      | 2     | a ^ b              | `[2, 10]`        | `1024` |
| `sqrt`       | 1     | √a (a ≥ 0)         | `[81]`           | `9`    |
| `percentage` | 1     | a ÷ 100            | `[50]`           | `0.5`  |

#### Error codes

| Code | HTTP | When |
|------|------|------|
| `INVALID_JSON` | 400 | Body isn't valid JSON (e.g. a non-numeric operand) |
| `INVALID_OPERATION` | 400 | `operation` missing/empty |
| `UNKNOWN_OPERATION` | 400 | `operation` not recognized |
| `INVALID_ARITY` | 400 | Wrong number of operands for the operation |
| `INVALID_OPERAND` | 400 | An operand is `NaN`/`Infinity` |
| `DIVIDE_BY_ZERO` | 400 | Division by zero |
| `NEGATIVE_SQRT` | 400 | √ of a negative number |
| `NON_FINITE_RESULT` | 400 | Result overflowed to `±Inf`/`NaN` |
| `INTERNAL` | 500 | Unexpected server error (defensive) |

### `GET /health`

```json
{ "status": "ok", "operations": ["add","divide","multiply","percentage","power","sqrt","subtract"] }
```

### Example calls

```bash
# Basic
curl -s localhost:8000/api/v1/calculate -H 'content-type: application/json' \
  -d '{"operation":"multiply","operands":[7,6]}'
# {"operation":"multiply","operands":[7,6],"result":42}

# Advanced (exponentiation)
curl -s localhost:8000/api/v1/calculate -H 'content-type: application/json' \
  -d '{"operation":"power","operands":[2,10]}'
# {"operation":"power","operands":[2,10],"result":1024}

# Edge case (division by zero) — HTTP 400
curl -s localhost:8000/api/v1/calculate -H 'content-type: application/json' \
  -d '{"operation":"divide","operands":[5,0]}'
# {"error":{"code":"DIVIDE_BY_ZERO","message":"Cannot divide by zero"}}
```

---

## Testing & coverage

### Backend (Go)

```bash
cd backend
go test ./... -cover                                  # quick summary
go test ./... -coverprofile=coverage.out              # profile
go tool cover -func=coverage.out                      # per-function
go tool cover -html=coverage.out -o coverage.html     # HTML report
```

Current: **calc 96.8%**, **api 90.2%** of statements (the untested `cmd/server` bootstrap
pulls the overall number to ~78%).

### Frontend (Vitest + React Testing Library)

```bash
cd frontend
npm run test                 # run once
npm run test:coverage        # coverage report (text + HTML in coverage/)
```

Current: **27 tests**, **~96%** statements. The pure keypad reducer, the API client, the
`TitleBar` bridge, and full user flows (multiply, chained ops, divide-by-zero recovery,
unary √, clear) are covered.

---

## Project structure

```text
backend/
  cmd/server/main.go          composition root (wire calc + api, graceful shutdown)
  internal/calc/              domain: Operation, operations, registry, Calculator, errors
  internal/api/               transport: router, handler, dto, middleware, response
  Dockerfile                  multi-stage static build → alpine + healthcheck
frontend/
  electron/                   main.cjs, preload.cjs, ipc/window.cjs (custom chrome)
  src/
    components/               TitleBar, Calculator, Display, Keypad
    hooks/                    useCalculator (+ pure calculatorReducer)
    lib/api.ts                typed calculate() client
  nginx.conf                  SPA + /api proxy
  Dockerfile                  vite build → nginx
docker-compose.yml            one-command frontend + backend
specs/001-full-stack-calculator/   spec-kit spec, plan, research, data-model, contract
PROMPTS.md                    AI prompts used to build this
```

---

## Design decisions & assumptions

- **Backend is authoritative.** The frontend calls the API for every arithmetic result; it
  only does lightweight entry formatting locally.
- **Strategy registry over a switch.** Each operation implements one interface and registers
  itself; the `Calculator` centralizes arity + finite-value checks. Adding an operation is
  additive — Open-Closed in practice.
- **Single generic endpoint.** `POST /calculate {operation, operands[]}` handles unary and
  binary operations uniformly and needs no new route per operation.
- **float64 with a finite-result guard.** Matches JSON/JS numerics; overflow or undefined math
  becomes a clean `NON_FINITE_RESULT` error instead of leaking `NaN`/`Inf` into JSON.
- **Percentage semantics**: `percentage(x) = x / 100` (so `50 → 0.5`).
- **One UI codebase for two runtimes.** Electron and the browser render the same React tree;
  window controls call `window.desktop?.…`, which is present only under Electron and no-ops in
  the browser (graceful degradation, no duplication).
- **Docker serves the browser build.** Electron needs a display server, so running it headless
  in a container (xvfb/VNC) is intentionally out of scope; evaluators get a one-command browser
  experience while the desktop app remains available locally.

The full rationale lives in
[`specs/001-full-stack-calculator/`](./specs/001-full-stack-calculator/) (spec, plan, research,
data-model, OpenAPI contract).

---

## Development process

Built with a spec-driven flow: alignment via a design Q&A pass, a written spec + plan
(GitHub spec-kit under `specs/`), a tracked task breakdown, then implementation with tests at
each step. The AI prompts used are recorded in [`PROMPTS.md`](./PROMPTS.md).
