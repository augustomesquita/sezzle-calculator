# Implementation Plan: Full-Stack Calculator

**Branch**: `001-full-stack-calculator` | **Date**: 2026-07-02 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-full-stack-calculator/spec.md`

## Summary

Build a stateless Go REST microservice that computes seven arithmetic operations and a single
React + TypeScript frontend that runs as both an Electron desktop app (custom frameless chrome)
and a browser SPA from the same build. Package the whole system so `docker compose up` starts
backend + browser-served frontend together. Both layers unit-tested with coverage; documented
with a Mermaid architecture diagram.

## Technical Context

**Language/Version**: Go 1.22 (backend); TypeScript 5.x / React 18 (frontend); Node 20 (build).

**Primary Dependencies**: Backend — Go stdlib only (`net/http` with 1.22 `ServeMux`
method+path routing); no web framework. Frontend — React 18, Vite 5, Electron 30, lucide-react
(icons), Vitest + React Testing Library, Tailwind CSS for styling.

**Storage**: None. The service is stateless; no persistence.

**Testing**: Backend — Go `testing` + table-driven tests, `go test -coverprofile`. Frontend —
Vitest (`--coverage`, v8 provider) + React Testing Library; MSW or fetch mock for the API client.

**Target Platform**: Backend — Linux container (also runs on Windows/macOS dev). Frontend —
Chromium (Electron) + modern browsers. Docker via Compose.

**Project Type**: Web application (separate `backend/` + `frontend/`) plus an Electron shell.

**Performance Goals**: Interactive latency only; a calculation round-trip < 50 ms locally.
Not throughput-bound.

**Constraints**: No client-side arithmetic (backend authoritative). No duplicated UI logic
between Electron and browser. All error results structured JSON; never emit `NaN`/`Inf`.

**Scale/Scope**: Single-user desktop / demo scale. 7 operations, 1 primary endpoint + health.

## Constitution Check

No project constitution defined (`.specify/memory/constitution.md` is template-only), so no
explicit gates. Self-imposed engineering gates applied instead:

- **SOLID / Clean Code**: operations behind a strategy registry (Open-Closed — add an operation
  without touching the dispatcher). Single Responsibility per package (`calc` domain, `api`
  transport). Dependency inversion: handlers depend on a `Calculator` interface, not concretes.
- **DRY**: one operation registry; one shared API client on the frontend used by both Electron
  and browser; one React component tree for both runtimes.
- **Testability**: pure domain functions (no I/O) → trivially unit-testable; transport tested via
  `httptest`; frontend logic (keypad reducer, API client) unit-tested in isolation.

**Result**: PASS (no violations; see Complexity Tracking — none needed).

## Project Structure

### Documentation (this feature)

```text
specs/001-full-stack-calculator/
├── plan.md              # This file
├── research.md          # Phase 0: decisions & rationale
├── data-model.md        # Phase 1: entities & validation rules
├── quickstart.md        # Phase 1: run instructions
└── contracts/
    └── openapi.yaml     # Phase 1: REST contract
```

### Source Code (repository root)

```text
backend/
├── cmd/server/main.go          # composition root: wire calc + api, start http.Server
├── internal/
│   ├── calc/
│   │   ├── operation.go        # Operation interface + arity
│   │   ├── operations.go       # add/sub/mul/div/power/sqrt/percentage strategies
│   │   ├── registry.go         # name -> Operation (Open-Closed dispatch)
│   │   ├── calculator.go       # Calculator: validate arity + finite result
│   │   └── errors.go           # domain error types (DivideByZero, NegativeSqrt, ...)
│   └── api/
│       ├── handler.go          # POST /api/v1/calculate, GET /api/v1/health
│       ├── dto.go              # request/response/error JSON shapes
│       ├── middleware.go       # CORS, JSON content-type, recover
│       └── router.go           # ServeMux wiring
├── go.mod
└── *_test.go                   # table-driven tests colocated per package

frontend/
├── electron/
│   ├── main.ts                 # BrowserWindow frame:false, load build/dev URL
│   ├── preload.ts              # contextBridge -> window.desktop (min/max/close)
│   └── ipc/window.ts           # window control IPC handlers
├── src/
│   ├── main.tsx                # React entry
│   ├── App.tsx                 # composes TitleBar + Calculator
│   ├── components/
│   │   ├── TitleBar.tsx        # custom chrome; no-ops window controls in browser
│   │   ├── Calculator.tsx      # keypad + display
│   │   ├── Display.tsx
│   │   └── Keypad.tsx
│   ├── hooks/useCalculator.ts  # keypad state machine (reducer)
│   ├── lib/
│   │   ├── api.ts              # typed calculate() client
│   │   └── operations.ts       # shared op metadata (labels, arity)
│   ├── types.ts
│   └── env.d.ts                # window.desktop typing
├── index.html
├── vite.config.ts
├── package.json
└── src/**/*.test.ts(x)         # Vitest colocated

deploy/
├── nginx.conf                  # serve SPA + proxy /api to backend
docker-compose.yml
backend/Dockerfile              # multi-stage: build static Go binary -> scratch/alpine
frontend/Dockerfile            # multi-stage: vite build -> nginx serve
README.md                       # setup, run, API examples, design, Mermaid diagram
```

**Structure Decision**: Web-application layout (`backend/` + `frontend/`). The Electron shell
lives inside `frontend/electron/` and loads the *same* Vite build that Docker serves via nginx,
satisfying "no duplicated UI logic" (FR-010). Backend uses Go's standard `internal/` layering
with a clear domain (`calc`) / transport (`api`) split.

## Phase 0 — Research (see research.md)

Key decisions: stdlib `net/http` over gin/chi; strategy-registry for operations; single generic
endpoint over per-op routes; float64 with finite-result guard; nginx reverse-proxy for CORS-free
browser path; npm for reproducible Docker.

## Phase 1 — Design (see data-model.md, contracts/openapi.yaml, quickstart.md)

Defines the request/response/error DTOs, per-operation arity + validation rules, the OpenAPI
contract for `POST /api/v1/calculate` and `GET /api/v1/health`, and the developer quickstart.

## Complexity Tracking

None. No constitution violations; no extra projects or patterns beyond what SOLID/testability
directly justify.
