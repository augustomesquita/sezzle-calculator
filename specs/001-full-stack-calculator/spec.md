# Feature Specification: Full-Stack Calculator

**Feature Branch**: `001-full-stack-calculator`

**Created**: 2026-07-02

**Status**: Approved

**Input**: User description: "Full-stack calculator app — React (Electron/TypeScript) frontend consuming a Go REST backend microservice. Basic + advanced arithmetic. Clean, testable, documented, Dockerized."

## Overview

A desktop calculator whose arithmetic is computed by a stateless Go REST microservice.
The frontend is a single React + TypeScript codebase that runs two ways from the **same
build**:

1. As a **native desktop app** via a thin Electron shell with custom window chrome
   (frameless window; app-owned minimize / maximize / close controls).
2. As a **browser SPA** served by nginx in Docker, so evaluators can run the whole system
   (frontend + backend) with a single `docker compose up`.

The backend is the single source of truth for calculation and validation; the frontend
performs lightweight pre-validation for UX only.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Basic arithmetic (Priority: P1)

A user enters numbers and performs addition, subtraction, multiplication, or division on a
calculator keypad and sees the correct result.

**Why this priority**: Core value. Without it there is no calculator.

**Independent Test**: Launch frontend + backend, compute `12 + 8 = 20`, `9 / 4 = 2.25`,
verify displayed result matches backend response.

**Acceptance Scenarios**:

1. **Given** the calculator is open, **When** the user computes `7 × 6`, **Then** `42` is displayed.
2. **Given** a first operand and operator are entered, **When** a second operand and `=` are entered, **Then** the backend is called and the result shown.
3. **Given** any operation, **When** the backend returns a result, **Then** the UI never computes the arithmetic locally.

---

### User Story 2 - Division-by-zero & invalid input handling (Priority: P1)

A user attempts an invalid operation (divide by zero, √ of a negative, malformed number) and
receives a clear, non-crashing error message.

**Why this priority**: Robustness is explicitly required; edge cases must not crash either layer.

**Independent Test**: Send `10 / 0` and `√ -4`; confirm backend returns a 400 JSON error and
the UI shows a readable message while remaining usable.

**Acceptance Scenarios**:

1. **Given** a divisor of zero, **When** `=` is pressed, **Then** the UI shows "Cannot divide by zero" and stays interactive.
2. **Given** √ of a negative number, **When** applied, **Then** an error is shown, not `NaN`.
3. **Given** a non-numeric / overflowing payload reaches the API, **When** processed, **Then** a `400` with a structured JSON error is returned.

---

### User Story 3 - Advanced operations (Priority: P2)

A user performs exponentiation, square root, and percentage.

**Why this priority**: Listed as optional in the brief but explicitly requested for this build.

**Independent Test**: Compute `2 ^ 10 = 1024`, `√81 = 9`, `percentage(50) → 0.5`; verify against backend.

**Acceptance Scenarios**:

1. **Given** base `2` and exponent `10`, **When** exponent op runs, **Then** `1024` is shown.
2. **Given** `81`, **When** √ is pressed, **Then** `9` is shown immediately (unary op).
3. **Given** a value, **When** `%` is pressed, **Then** it is converted per the documented percentage semantics.

---

### User Story 4 - Native desktop chrome (Priority: P2)

The desktop app presents a frameless window with custom minimize / maximize / close buttons
and a draggable title bar, instead of the OS-default title bar.

**Why this priority**: Explicit requirement inspired by the `hunt_analyzer` project.

**Independent Test**: Launch Electron build; confirm no OS title bar, custom controls
minimize/maximize/close the window, and the title region drags the window.

**Acceptance Scenarios**:

1. **Given** the desktop app, **When** it opens, **Then** the OS title bar is absent and custom controls are visible.
2. **Given** the custom controls, **When** each is clicked, **Then** the window minimizes / toggles maximize / closes accordingly.

---

### User Story 5 - One-command Docker run (Priority: P2)

An evaluator runs the entire system with a single command and opens it in a browser.

**Why this priority**: Explicitly requested so challenge reviewers can run frontend + backend together.

**Independent Test**: From a clean checkout run `docker compose up`; open the served URL;
perform a calculation end-to-end.

**Acceptance Scenarios**:

1. **Given** Docker installed, **When** `docker compose up` runs, **Then** backend and frontend both start and the UI is reachable in a browser.
2. **Given** the browser UI, **When** a calculation is performed, **Then** it round-trips to the backend successfully (correct CORS / proxy).

---

### Edge Cases

- Division by zero → structured `400` error, UI message, no crash.
- Square root of a negative number → `400` error.
- Exponentiation overflow / `Infinity` / `NaN` results → `400` error, never a raw `Inf`/`NaN` in JSON.
- Missing/extra operands for an operation's arity (e.g. two operands for √) → `400` validation error.
- Non-numeric or missing fields in the request body → `400` validation error listing the problem.
- Unknown operation name → `400` error.
- Backend unreachable from frontend → UI shows a connectivity error and stays usable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST compute addition, subtraction, multiplication, and division.
- **FR-002**: System MUST compute exponentiation, square root, and percentage.
- **FR-003**: Backend MUST expose the operations over a REST endpoint returning JSON.
- **FR-004**: Backend MUST validate input and reject invalid requests with a structured JSON error and appropriate HTTP status (`400` for client errors).
- **FR-005**: Backend MUST reject division by zero, √ of negatives, and non-finite results without crashing.
- **FR-006**: Frontend MUST call the backend for every arithmetic result (no client-side computation of the answer).
- **FR-007**: Frontend MUST perform lightweight input pre-validation and display readable error messages for backend errors.
- **FR-008**: Frontend MUST be responsive with basic mobile support (browser mode).
- **FR-009**: Desktop build MUST present custom window chrome (frameless + app-owned minimize/maximize/close + draggable region).
- **FR-010**: The same React codebase MUST power both the Electron desktop app and the browser SPA (no duplicated UI logic).
- **FR-011**: Both layers MUST have unit tests covering key functionality, with a coverage report obtainable.
- **FR-012**: The system MUST be runnable via a single Docker Compose command exposing frontend + backend together.
- **FR-013**: Documentation MUST include setup, run instructions, API examples, design rationale, and a Mermaid architecture diagram.

### Key Entities

- **Operation**: an arithmetic action identified by name (`add`, `subtract`, `multiply`, `divide`, `power`, `sqrt`, `percentage`), with a defined arity (unary or binary).
- **CalculationRequest**: `{ operation: string, operands: number[] }`.
- **CalculationResult**: `{ operation, operands, result: number }`.
- **ApiError**: `{ error: { code: string, message: string } }`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All seven operations return correct results for representative inputs.
- **SC-002**: Every documented edge case yields a structured error and no crash on either layer.
- **SC-003**: A fresh clone runs end-to-end via a single `docker compose up`.
- **SC-004**: Backend and frontend unit test suites pass and produce coverage reports.
- **SC-005**: README renders a Mermaid architecture diagram and documents setup, run, and API usage.

## Assumptions

- Percentage semantics: unary `percentage(x)` returns `x / 100` (e.g. `50 → 0.5`). Documented in README.
- Numeric domain is IEEE-754 `float64`; results must be finite or the request is rejected.
- Docker path serves the frontend as a browser SPA; Electron is the native desktop experience over the same build. Running literal Electron inside a container (xvfb/VNC) is explicitly out of scope.
- Evaluators have Docker; local dev assumes Node.js (npm) and Go toolchains.
