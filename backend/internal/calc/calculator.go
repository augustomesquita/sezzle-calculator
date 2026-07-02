package calc

import "math"

// Calculator validates a request and delegates the arithmetic to the matching
// operation. It centralizes the cross-cutting rules — operation existence,
// arity, finite operands, and finite results — so individual operations stay
// tiny and focused (Single Responsibility).
type Calculator struct {
	registry *Registry
}

// NewCalculator returns a Calculator backed by the given registry.
func NewCalculator(registry *Registry) *Calculator {
	return &Calculator{registry: registry}
}

// Operations lists the available operation names.
func (c *Calculator) Operations() []string {
	return c.registry.Names()
}

// Calculate resolves operation, validates operands, and returns the result.
// Every failure is a *DomainError with a stable code, so callers never receive
// a bare error of unknown shape.
func (c *Calculator) Calculate(operation string, operands []float64) (float64, error) {
	op, ok := c.registry.Get(operation)
	if !ok {
		return 0, errUnknownOperation(operation)
	}

	if len(operands) != op.Arity() {
		return 0, errInvalidArity(operation, op.Arity(), len(operands))
	}

	for _, v := range operands {
		if math.IsNaN(v) || math.IsInf(v, 0) {
			return 0, errInvalidOperand()
		}
	}

	result, err := op.Apply(operands)
	if err != nil {
		return 0, err
	}

	if math.IsNaN(result) || math.IsInf(result, 0) {
		return 0, errNonFiniteResult()
	}

	return result, nil
}
