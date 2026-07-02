package api

import (
	"encoding/json"
	"errors"
	"net/http"

	"calculator/internal/calc"
)

// Calculator is the behaviour the HTTP layer needs from the domain. Depending
// on this interface (not the concrete *calc.Calculator) keeps the transport
// layer decoupled and lets tests inject fakes (Dependency Inversion).
type Calculator interface {
	Calculate(operation string, operands []float64) (float64, error)
	Operations() []string
}

// Handler holds the dependencies for the HTTP endpoints.
type Handler struct {
	calculator Calculator
}

// NewHandler wires a Handler to a Calculator.
func NewHandler(calculator Calculator) *Handler {
	return &Handler{calculator: calculator}
}

// Health responds with a small liveness payload plus the supported operations.
func (h *Handler) Health(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{
		"status":     "ok",
		"operations": h.calculator.Operations(),
	})
}

// Calculate decodes the request, delegates to the domain, and renders either a
// result or a structured error.
func (h *Handler) Calculate(w http.ResponseWriter, r *http.Request) {
	var req CalculationRequest
	dec := json.NewDecoder(r.Body)
	if err := dec.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, codeInvalidJSON, "Request body is not valid JSON")
		return
	}

	if req.Operation == "" {
		writeError(w, http.StatusBadRequest, codeInvalidOperation, "Operation is required")
		return
	}

	result, err := h.calculator.Calculate(req.Operation, req.Operands)
	if err != nil {
		h.writeDomainError(w, err)
		return
	}

	writeJSON(w, http.StatusOK, CalculationResult{
		Operation: req.Operation,
		Operands:  req.Operands,
		Result:    result,
	})
}

// writeDomainError maps a *calc.DomainError to its HTTP status. An error of any
// other type is treated as an internal failure rather than leaked to the client.
func (h *Handler) writeDomainError(w http.ResponseWriter, err error) {
	var de *calc.DomainError
	if !errors.As(err, &de) {
		writeError(w, http.StatusInternalServerError, codeInternal, "Internal server error")
		return
	}
	writeError(w, statusForDomainCode(de.Code), de.Code, de.Message)
}

// statusForDomainCode maps stable domain codes to HTTP statuses. Every known
// client-caused domain error is a 400; an unrecognized code defaults to 400 as
// well since domain errors are, by definition, caused by the request.
func statusForDomainCode(code string) int {
	switch code {
	case calc.CodeUnknownOperation,
		calc.CodeInvalidArity,
		calc.CodeInvalidOperand,
		calc.CodeDivideByZero,
		calc.CodeNegativeSqrt,
		calc.CodeNonFiniteResult:
		return http.StatusBadRequest
	default:
		return http.StatusBadRequest
	}
}
