# Prompts used

This project was built with an AI coding agent (Claude Code) following a spec-driven workflow:
**align → spec → tasks → implement**. This file records the prompts and the key decisions the
agent was asked to make.

## 1. Original assignment prompt

The single driving prompt was the challenge brief, with these explicit additions:

- Implement **all** operations, including the "optional" ones (exponentiation, square root,
  percentage).
- Provide a **Dockerfile / compose** so evaluators can run frontend + backend together.
- Add a **Mermaid** architecture diagram to the README.
- Apply **SOLID / Clean Code**, avoid duplication.
- Use a structured dev flow (design Q&A → spec-kit → task tracking → implementation).

## 2. Design-alignment questions (and the answers chosen)

Before coding, the agent surfaced the load-bearing decisions. Answers used:

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Frontend delivery | **Browser SPA served by nginx** | One-command Docker run; identical for every reviewer (an initial Electron desktop shell was later removed — see follow-up prompts) |
| Calculator UX | **Classic keypad** | Most intuitive; each op round-trips to the backend |
| API shape | **Single `POST /api/v1/calculate {operation, operands[]}`** | Uniform for unary/binary; Open-Closed |
| Frontend package manager | **npm** | Universal for reviewers; clean Docker caching |
| Numeric domain | **float64 + finite-result guard** | Matches JSON/JS; clean errors instead of NaN/Inf |
| Percentage semantics | **`x / 100`** | Unambiguous and composable |

## 3. Representative implementation prompts

Paraphrased instructions given to the agent, in order:

1. "Verify the dev tools are available (design Q&A, spec-kit, task tracker); stop if any is
   missing." → confirmed availability, substituted the task tracker.
2. "Write the spec and plan in spec-kit: operations, validation rules, error contract, project
   structure."
3. "Implement the Go backend: a strategy registry of pure operations, a Calculator that
   validates arity and finiteness, an HTTP layer mapping domain errors to structured JSON.
   Table-driven tests, coverage."
4. "Implement the React frontend: a typed API client, a pure keypad reducer plus a
   `useCalculator` hook (async orchestration), presentational components. Vitest + RTL tests,
   coverage."
5. "Write the Dockerfiles, nginx config, and compose so `docker compose up` serves the SPA and
   proxies `/api` to the backend. Build and verify end-to-end."
6. "Write the README with setup, run, API examples, design rationale, and a Mermaid diagram."

## 4. Follow-up prompts (iteration)

7. "Actually run the app — both locally and via Docker." → drove the browser end-to-end (real
   clicks, live backend round-trips, division-by-zero error path) and the local Vite dev flow.
8. "Make the calculator responsive so a large window doesn't stretch it edge-to-edge." →
   centered, size-capped card that still fills small/mobile viewports.
9. "Remove Electron; make the frontend web-only." → deleted the Electron shell, the desktop
   bridge, and the custom window controls; the frontend is now a plain browser SPA.

## Notes

- An earlier iteration wrapped the same React build in an Electron desktop shell (custom
  frameless chrome, patterned on the `hunt_analyzer` project); it was later removed at the
  user's request, leaving a web-only SPA.
- The agent ran the backend tests inside a `golang:1.22-alpine` container (no local Go
  toolchain) and the frontend tests locally with Vitest.
- Every layer was verified before moving on: `go test`/`gofmt`/`go vet`, `tsc`, `vitest`, a
  production `vite build`, and a live `docker compose up` smoke test of all seven operations
  plus the division-by-zero error path.
