# Phase 1 — Quickstart

## Run everything with Docker (recommended for evaluators)

```bash
docker compose up --build
# open http://localhost:8080
```

nginx serves the SPA on `:8080` and proxies `/api/*` to the Go backend on `:8000`.

## Local development

### Backend

```bash
cd backend
go run ./cmd/server        # listens on :8000
go test ./... -cover       # unit tests + coverage summary
go test ./... -coverprofile=coverage.out && go tool cover -func=coverage.out
```

### Frontend (browser dev)

```bash
cd frontend
npm ci
npm run dev                # Vite dev server, proxies /api to :8000
npm run test -- --coverage # Vitest + coverage
```

### Frontend (Electron desktop)

```bash
cd frontend
npm run electron:dev       # Vite + Electron with custom frameless chrome
```

## Smoke test the API

```bash
curl -s localhost:8000/api/v1/calculate \
  -H 'content-type: application/json' \
  -d '{"operation":"divide","operands":[10,4]}'
# {"operation":"divide","operands":[10,4],"result":2.5}
```
