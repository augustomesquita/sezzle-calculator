package api

// CalculationRequest is the JSON body accepted by POST /api/v1/calculate.
type CalculationRequest struct {
	Operation string    `json:"operation"`
	Operands  []float64 `json:"operands"`
}

// CalculationResult is the success response.
type CalculationResult struct {
	Operation string    `json:"operation"`
	Operands  []float64 `json:"operands"`
	Result    float64   `json:"result"`
}

// apiError is the error envelope: { "error": { "code": ..., "message": ... } }.
type apiError struct {
	Error errorBody `json:"error"`
}

type errorBody struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

// Transport-level error codes (domain codes live in the calc package).
const (
	codeInvalidJSON      = "INVALID_JSON"
	codeInvalidOperation = "INVALID_OPERATION"
	codeInternal         = "INTERNAL"
)
