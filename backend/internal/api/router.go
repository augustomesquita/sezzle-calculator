package api

import "net/http"

// NewRouter builds the HTTP handler for the service: the two API routes wrapped
// in the shared middleware chain. Using the Go 1.22 ServeMux, method + path are
// matched together, so a wrong method yields 405 automatically.
func NewRouter(h *Handler) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/v1/health", h.Health)
	mux.HandleFunc("POST /api/v1/calculate", h.Calculate)

	return chain(mux, withRecover, withLogging, withCORS)
}
