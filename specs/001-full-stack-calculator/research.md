# Phase 0 — Research & Decisions

## D1. Backend HTTP: stdlib `net/http` vs framework (gin/chi/echo)

**Decision**: Go stdlib `net/http` with the Go 1.22 `ServeMux` (method + pattern routing).

**Rationale**: The service has two routes and no middleware ecosystem needs. Stdlib keeps the
dependency surface at zero, is idiomatic, and demonstrates clean composition without magic.
Adding gin/chi would be unjustified complexity for a 2-route microservice.

**Rejected**: gin/echo (heavy deps, unneeded features), chi (nice but stdlib 1.22 covers it).

## D2. Operation dispatch: strategy registry vs switch statement

**Decision**: Each operation implements an `Operation` interface (`Apply`, `Arity`, `Name`);
a registry maps operation name → `Operation`. The `Calculator` looks up by name and delegates.

**Rationale**: Open-Closed Principle — new operations register themselves without editing a
central switch. Each operation is independently unit-testable as a pure function. Avoids a
growing `switch` (a Clean Code smell) and centralizes arity/finite validation in the Calculator.

**Rejected**: one big `switch operation` in the handler (violates OCP, mixes transport + domain).

## D3. API shape: single generic endpoint vs per-operation routes

**Decision**: Single `POST /api/v1/calculate` accepting `{operation, operands[]}`.

**Rationale**: Uniform handling of unary (`sqrt`, `percentage`) and binary ops; one validation
path; adding an operation needs no new route (pairs with D2). Simpler client (one typed
function). A `GET /api/v1/health` is added for container healthchecks.

**Rejected**: `/add`, `/subtract`, … — route + handler duplication, and awkward for unary ops.

## D4. Numeric domain: float64 vs arbitrary precision (big.Float/decimal)

**Decision**: IEEE-754 `float64`, with a guard that rejects non-finite results
(`NaN`, `±Inf`) as a `400` error.

**Rationale**: Matches JSON's number model and JS's `number`, so no cross-layer surprises.
Sufficient for a calculator demo. The finite-result guard turns overflow/undefined math into
clean, structured errors instead of leaking `NaN`/`Inf` into JSON (which isn't valid JSON).

**Rejected**: `shopspring/decimal` / `big.Float` — real precision benefits, but over-engineered
for the brief and complicates the JSON contract.

## D5. Percentage semantics

**Decision**: Unary `percentage(x) = x / 100`.

**Rationale**: Unambiguous and composable (user can then multiply). Documented explicitly in
README to remove interpretation risk. Binary "X% of Y" is left out to keep operation arity clean.

## D6. Electron + Docker reconciliation

**Decision**: One React/Vite build. Electron (`frontend/electron/main.ts`) loads that build for
the native desktop app with custom frameless chrome. Docker builds the same Vite output and
serves it via nginx; nginx also reverse-proxies `/api` to the backend so the browser path needs
no CORS. Running literal Electron inside a container is out of scope.

**Rationale**: Electron is a GUI runtime needing a display server; headless-in-Docker (xvfb +
VNC) is fragile and slow and adds nothing for evaluation. Serving the identical SPA gives
reviewers a one-command run while preserving the desktop experience for local use — and keeps a
single UI codebase (FR-010, DRY).

**Rejected**: Electron-in-Docker via xvfb/noVNC (fragile, heavy); duplicating UI for web (DRY
violation).

## D7. TitleBar behaviour across runtimes

**Decision**: `TitleBar` calls `window.desktop?.minimize()/maximize()/close()`; the preload
bridge only exists in Electron. In the browser those are `undefined`, so the buttons become inert
(or hidden). The draggable region uses CSS `-webkit-app-region: drag` which browsers ignore
harmlessly.

**Rationale**: Same component in both runtimes with no branching duplication; graceful
degradation in the browser.

## D8. CORS strategy

**Decision**: In Docker/browser, nginx proxies `/api` → backend (same-origin, no CORS needed).
For local Electron/dev hitting the backend cross-origin, the backend enables permissive CORS via
a small middleware. Backend base URL is injected via Vite env (`VITE_API_BASE_URL`), defaulting
to a relative `/api/v1` (proxy) and overridable for dev.

## D9. Frontend package manager

**Decision**: npm. Universal availability for reviewers and simplest Docker layer caching
(`npm ci`). (Reference project uses bun; portability wins here.)

## D10. Testing tools

**Decision**: Backend — Go `testing`, table-driven, `httptest` for handlers, `go test -cover`.
Frontend — Vitest + React Testing Library; coverage via v8 provider. Both produce reports
(`coverage.out` / `coverage/`), documented in README.
