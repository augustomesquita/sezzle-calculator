package calc

import "math"

// This file defines the seven built-in arithmetic strategies. Each is a tiny,
// pure implementation of Operation. Binary operations take operands[0] as the
// left-hand side and operands[1] as the right-hand side.

type addOp struct{}

func (addOp) Name() string                       { return "add" }
func (addOp) Arity() int                         { return 2 }
func (addOp) Apply(o []float64) (float64, error) { return o[0] + o[1], nil }

type subtractOp struct{}

func (subtractOp) Name() string                       { return "subtract" }
func (subtractOp) Arity() int                         { return 2 }
func (subtractOp) Apply(o []float64) (float64, error) { return o[0] - o[1], nil }

type multiplyOp struct{}

func (multiplyOp) Name() string                       { return "multiply" }
func (multiplyOp) Arity() int                         { return 2 }
func (multiplyOp) Apply(o []float64) (float64, error) { return o[0] * o[1], nil }

type divideOp struct{}

func (divideOp) Name() string { return "divide" }
func (divideOp) Arity() int   { return 2 }
func (divideOp) Apply(o []float64) (float64, error) {
	if o[1] == 0 {
		return 0, errDivideByZero()
	}
	return o[0] / o[1], nil
}

type powerOp struct{}

func (powerOp) Name() string                       { return "power" }
func (powerOp) Arity() int                         { return 2 }
func (powerOp) Apply(o []float64) (float64, error) { return math.Pow(o[0], o[1]), nil }

type sqrtOp struct{}

func (sqrtOp) Name() string { return "sqrt" }
func (sqrtOp) Arity() int   { return 1 }
func (sqrtOp) Apply(o []float64) (float64, error) {
	if o[0] < 0 {
		return 0, errNegativeSqrt()
	}
	return math.Sqrt(o[0]), nil
}

type percentageOp struct{}

func (percentageOp) Name() string                       { return "percentage" }
func (percentageOp) Arity() int                         { return 1 }
func (percentageOp) Apply(o []float64) (float64, error) { return o[0] / 100, nil }

// builtinOperations returns a fresh slice of the default strategies.
func builtinOperations() []Operation {
	return []Operation{
		addOp{}, subtractOp{}, multiplyOp{}, divideOp{},
		powerOp{}, sqrtOp{}, percentageOp{},
	}
}
