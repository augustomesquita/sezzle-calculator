package api

import (
	"encoding/json"
	"net/http"
)

// writeJSON serializes v as JSON with the given status. Centralizing this keeps
// every response consistent (content-type + encoding) and avoids repetition.
func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	// A body we constructed ourselves cannot fail to encode; ignore the error.
	_ = json.NewEncoder(w).Encode(v)
}

// writeError renders the standard error envelope.
func writeError(w http.ResponseWriter, status int, code, message string) {
	writeJSON(w, status, apiError{Error: errorBody{Code: code, Message: message}})
}
