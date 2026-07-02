package calc

import "sort"

// Registry maps an operation name to its implementation. It is the single
// dispatch point, so extending the calculator with a new operation is a matter
// of registering it here (or passing it to NewRegistry) — no switch to edit.
type Registry struct {
	ops map[string]Operation
}

// NewRegistry builds a registry from the given operations. A later operation
// with the same name overrides an earlier one, which makes overriding a
// built-in in tests straightforward.
func NewRegistry(operations ...Operation) *Registry {
	ops := make(map[string]Operation, len(operations))
	for _, op := range operations {
		ops[op.Name()] = op
	}
	return &Registry{ops: ops}
}

// DefaultRegistry returns a registry preloaded with the seven built-in
// operations.
func DefaultRegistry() *Registry {
	return NewRegistry(builtinOperations()...)
}

// Get returns the operation registered under name.
func (r *Registry) Get(name string) (Operation, bool) {
	op, ok := r.ops[name]
	return op, ok
}

// Names returns the registered operation names in sorted order (stable output
// for docs, health payloads, and tests).
func (r *Registry) Names() []string {
	names := make([]string, 0, len(r.ops))
	for name := range r.ops {
		names = append(names, name)
	}
	sort.Strings(names)
	return names
}
