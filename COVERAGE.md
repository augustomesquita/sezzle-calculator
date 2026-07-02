# Coverage report

Snapshot of unit-test coverage for both layers. Regenerate with the commands in each section.

## Backend (Go)

```bash
cd backend
go test ./... -coverprofile=coverage.out
go tool cover -func=coverage.out
```

| Package | Statement coverage |
|---------|--------------------|
| `internal/calc` (domain) | **96.8%** |
| `internal/api` (transport) | **90.2%** |
| `cmd/server` (bootstrap, untested by design) | 0% |
| **Total** | **78.5%** |

The domain and transport packages — where the logic lives — are ~90–97%. The overall figure is
pulled down only by `cmd/server/main.go`, the process bootstrap (signal handling, graceful
shutdown), which is intentionally not unit-tested.

Every operation, every domain error path (divide-by-zero, negative sqrt, bad arity, non-finite
operand/result, unknown operation), and every HTTP mapping (200/400/405, CORS preflight,
malformed JSON) is covered.

## Frontend (Vitest + React Testing Library)

```bash
cd frontend
npm run test:coverage
```

| Metric | Value |
|--------|-------|
| Tests | **27 passing** |
| Statements | **96.1%** |
| Branches | **87.8%** |
| Functions | **85.7%** |

Covered: the pure keypad reducer (all transitions), number formatting, the typed API client
(success, backend error mapping, network failure), the `TitleBar` desktop bridge (present and
absent), and end-to-end user flows (multiply, chained operations, divide-by-zero recovery,
unary square root, clear).
