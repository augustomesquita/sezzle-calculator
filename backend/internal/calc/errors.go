package calc

import "fmt"

// Error codes are stable, machine-readable identifiers. The transport layer
// maps each to an HTTP status; clients can switch on them without parsing
// human-readable messages.
const (
	CodeUnknownOperation = "UNKNOWN_OPERATION"
	CodeInvalidArity     = "INVALID_ARITY"
	CodeInvalidOperand   = "INVALID_OPERAND"
	CodeDivideByZero     = "DIVIDE_BY_ZERO"
	CodeNegativeSqrt     = "NEGATIVE_SQRT"
	CodeNonFiniteResult  = "NON_FINITE_RESULT"
)

// DomainError is a calculation failure carrying a stable Code and a
// human-readable Message. It is the only error type the calc package returns,
// so the API layer can map every failure deterministically.
type DomainError struct {
	Code    string
	Message string
}

func (e *DomainError) Error() string { return e.Message }

func newDomainError(code, message string) *DomainError {
	return &DomainError{Code: code, Message: message}
}

func errUnknownOperation(name string) *DomainError {
	return newDomainError(CodeUnknownOperation, fmt.Sprintf("Unknown operation %q", name))
}

func errInvalidArity(name string, want, got int) *DomainError {
	return newDomainError(CodeInvalidArity,
		fmt.Sprintf("Operation %q expects %d operand(s), got %d", name, want, got))
}

func errInvalidOperand() *DomainError {
	return newDomainError(CodeInvalidOperand, "Operands must be finite numbers")
}

func errDivideByZero() *DomainError {
	return newDomainError(CodeDivideByZero, "Cannot divide by zero")
}

func errNegativeSqrt() *DomainError {
	return newDomainError(CodeNegativeSqrt, "Cannot take the square root of a negative number")
}

func errNonFiniteResult() *DomainError {
	return newDomainError(CodeNonFiniteResult, "Result is not a finite number")
}
