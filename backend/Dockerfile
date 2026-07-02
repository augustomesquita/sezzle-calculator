# syntax=docker/dockerfile:1

# --- Build stage: compile a static, dependency-free binary ---
FROM golang:1.22-alpine AS build
WORKDIR /src

# Copy module metadata first for better layer caching. (No third-party deps, so
# go.sum is absent by design.)
COPY go.mod ./
RUN go mod download

COPY . .
# CGO disabled -> fully static binary that runs on a minimal base image.
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /out/server ./cmd/server

# --- Runtime stage: tiny image with just the binary ---
FROM alpine:3.20
# wget is used by the container healthcheck; add an unprivileged user.
RUN apk add --no-cache wget && adduser -D -u 10001 app
WORKDIR /app
COPY --from=build /out/server /app/server
USER app

ENV PORT=8000
EXPOSE 8000

HEALTHCHECK --interval=10s --timeout=3s --retries=5 \
  CMD wget -q --spider http://localhost:8000/api/v1/health || exit 1

ENTRYPOINT ["/app/server"]
