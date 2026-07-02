# Prompts used

This project was built with an AI coding agent (Claude Code) following a spec-driven workflow:
**align → spec → tasks → implement**. This file records the prompts and the key decisions the
agent was asked to make.

## 1. Original assignment prompt

The single driving prompt was the challenge brief, with these explicit additions:

- Implement **all** operations, including the "optional" ones (exponentiation, square root,
  percentage).
- Provide a **Dockerfile / compose** so evaluators can run frontend + backend together.
- Use **Electron** for the frontend, with **custom window controls** (close/minimize) instead
  of the OS title bar — inspired by the `hunt_analyzer` project.
- Add a **Mermaid** architecture diagram to the README.
- Apply **SOLID / Clean Code**, avoid duplication.
- Use a structured dev flow (design Q&A → spec-kit → task tracking → implementation).

## 2. Design-alignment questions (and the answers chosen)

Before coding, the agent surfaced the load-bearing decisions. Answers used:

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Electron vs Docker | **Web build + Electron shell over the same React code** | Electron can't run headless in Docker; serve the identical SPA via nginx for a one-command run, keep the desktop app for local use, no UI duplication |
| Calculator UX | **Classic keypad** | Most intuitive; each op round-trips to the backend |
| API shape | **Single `POST /api/v1/calculate {operation, operands[]}`** | Uniform for unary/binary; Open-Closed |
| Frontend package manager | **npm** | Universal for reviewers; clean Docker caching |
| Numeric domain | **float64 + finite-result guard** | Matches JSON/JS; clean errors instead of NaN/Inf |
| Percentage semantics | **`x / 100`** | Unambiguous and composable |

## 3. Representative implementation prompts

Paraphrased instructions given to the agent, in order:

1. "Verify the dev tools are available (design Q&A, spec-kit, task tracker); stop if any is
   missing." → confirmed availability, substituted the task tracker.
2. "Explore `hunt_analyzer` and reuse its custom-window-chrome pattern (frameless
   `BrowserWindow`, preload `contextBridge`, IPC window controls, draggable region)."
3. "Write the spec and plan in spec-kit: operations, validation rules, error contract, the
   Electron/Docker reconciliation, project structure."
4. "Implement the Go backend: a strategy registry of pure operations, a Calculator that
   validates arity and finiteness, an HTTP layer mapping domain errors to structured JSON.
   Table-driven tests, coverage."
5. "Implement the React frontend: a typed API client, a pure keypad reducer plus a
   `useCalculator` hook (async orchestration), presentational components, and a `TitleBar`
   that uses `window.desktop` only under Electron. Vitest + RTL tests, coverage."
6. "Add the Electron shell (main/preload/IPC) loading the same Vite build."
7. "Write the Dockerfiles, nginx config, and compose so `docker compose up` serves the SPA and
   proxies `/api` to the backend. Build and verify end-to-end."
8. "Write the README with setup, run, API examples, design rationale, and a Mermaid diagram."

## Notes

- The agent ran the backend tests inside a `golang:1.22-alpine` container (no local Go
  toolchain) and the frontend tests locally with Vitest.
- Every layer was verified before moving on: `go test`/`gofmt`/`go vet`, `tsc`, `vitest`, a
  production `vite build`, and a live `docker compose up` smoke test of all seven operations
  plus the division-by-zero error path.
