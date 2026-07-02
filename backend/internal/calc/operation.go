package calc

// Operation is a single arithmetic strategy.
//
// Implementations are pure functions: they perform no I/O and hold no shared
// state, which keeps them trivially unit-testable. Adding a new arithmetic
// operation means writing one Operation and registering it — no existing code
// is modified (Open-Closed Principle).
type Operation interface {
	// Name is the stable identifier used in the API (e.g. "add").
	Name() string
	// Arity is the number of operands the operation requires.
	Arity() int
	// Apply computes the result. The caller guarantees len(operands) == Arity
	// and that every operand is finite; Apply only enforces operation-specific
	// preconditions (e.g. non-zero divisor) via a *DomainError.
	Apply(operands []float64) (float64, error)
}
