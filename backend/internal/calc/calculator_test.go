package calc

import (
	"errors"
	"math"
	"testing"
)

func TestCalculate_ValidOperations(t *testing.T) {
	c := NewCalculator(DefaultRegistry())

	cases := []struct {
		name      string
		operation string
		operands  []float64
		want      float64
	}{
		{"add", "add", []float64{12, 8}, 20},
		{"add negatives", "add", []float64{-5, -3}, -8},
		{"subtract", "subtract", []float64{10, 4}, 6},
		{"multiply", "multiply", []float64{7, 6}, 42},
		{"divide", "divide", []float64{9, 4}, 2.25},
		{"divide negative", "divide", []float64{-10, 2}, -5},
		{"power", "power", []float64{2, 10}, 1024},
		{"power zero exponent", "power", []float64{5, 0}, 1},
		{"power fractional", "power", []float64{9, 0.5}, 3},
		{"sqrt", "sqrt", []float64{81}, 9},
		{"sqrt zero", "sqrt", []float64{0}, 0},
		{"percentage", "percentage", []float64{50}, 0.5},
		{"percentage of 200", "percentage", []float64{200}, 2},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got, err := c.Calculate(tc.operation, tc.operands)
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if math.Abs(got-tc.want) > 1e-9 {
				t.Fatalf("got %v, want %v", got, tc.want)
			}
		})
	}
}

func TestCalculate_DomainErrors(t *testing.T) {
	c := NewCalculator(DefaultRegistry())

	cases := []struct {
		name      string
		operation string
		operands  []float64
		wantCode  string
	}{
		{"divide by zero", "divide", []float64{10, 0}, CodeDivideByZero},
		{"negative sqrt", "sqrt", []float64{-4}, CodeNegativeSqrt},
		{"unknown operation", "modulo", []float64{5, 2}, CodeUnknownOperation},
		{"too many operands", "sqrt", []float64{4, 9}, CodeInvalidArity},
		{"too few operands", "add", []float64{4}, CodeInvalidArity},
		{"nan operand", "add", []float64{math.NaN(), 1}, CodeInvalidOperand},
		{"inf operand", "add", []float64{math.Inf(1), 1}, CodeInvalidOperand},
		{"overflow result", "power", []float64{10, 400}, CodeNonFiniteResult},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			_, err := c.Calculate(tc.operation, tc.operands)
			if err == nil {
				t.Fatalf("expected error, got nil")
			}
			var de *DomainError
			if !errors.As(err, &de) {
				t.Fatalf("expected *DomainError, got %T", err)
			}
			if de.Code != tc.wantCode {
				t.Fatalf("got code %q, want %q", de.Code, tc.wantCode)
			}
		})
	}
}

func TestRegistry_Names(t *testing.T) {
	names := DefaultRegistry().Names()
	if len(names) != 7 {
		t.Fatalf("expected 7 operations, got %d: %v", len(names), names)
	}
	// Sorted, so first is "add" and it stays stable.
	if names[0] != "add" {
		t.Fatalf("expected sorted names, first = %q", names[0])
	}
}

func TestNewRegistry_OverridesByName(t *testing.T) {
	// A later operation with the same name wins — useful for test doubles.
	fake := stubOp{name: "add", arity: 2, result: 999}
	c := NewCalculator(NewRegistry(addOp{}, fake))
	got, err := c.Calculate("add", []float64{1, 1})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if got != 999 {
		t.Fatalf("override failed: got %v", got)
	}
}

type stubOp struct {
	name   string
	arity  int
	result float64
}

func (s stubOp) Name() string                     { return s.name }
func (s stubOp) Arity() int                       { return s.arity }
func (s stubOp) Apply([]float64) (float64, error) { return s.result, nil }
