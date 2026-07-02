# Phase 1 — Data Model & Validation

## Entities

### Operation (domain)

| Field | Type | Notes |
|-------|------|-------|
| name  | string | one of `add`, `subtract`, `multiply`, `divide`, `power`, `sqrt`, `percentage` |
| arity | int | number of required operands (2 for binary, 1 for unary) |

Arity table:

| Operation   | Arity | Semantics |
|-------------|-------|-----------|
| add         | 2     | a + b |
| subtract    | 2     | a - b |
| multiply    | 2     | a * b |
| divide      | 2     | a / b, b ≠ 0 |
| power       | 2     | a ^ b (base, exponent) |
| sqrt        | 1     | √a, a ≥ 0 |
| percentage  | 1     | a / 100 |

### CalculationRequest (transport in)

```json
{ "operation": "divide", "operands": [10, 4] }
```

Validation rules (in order):

1. `operation` present and non-empty → else `INVALID_OPERATION`.
2. `operation` known in registry → else `UNKNOWN_OPERATION`.
3. `operands` length equals the operation's arity → else `INVALID_ARITY`.
4. Every operand is a finite number (decoded as JSON number) → else `INVALID_OPERAND`.
5. Operation-specific preconditions:
   - divide: divisor (`operands[1]`) ≠ 0 → else `DIVIDE_BY_ZERO`.
   - sqrt: `operands[0]` ≥ 0 → else `NEGATIVE_SQRT`.
6. Result must be finite (not `NaN`/`±Inf`) → else `NON_FINITE_RESULT`.

### CalculationResult (transport out, 200)

```json
{ "operation": "divide", "operands": [10, 4], "result": 2.5 }
```

### ApiError (transport out, 400/500)

```json
{ "error": { "code": "DIVIDE_BY_ZERO", "message": "Cannot divide by zero" } }
```

Error code → HTTP status:

| Code | HTTP | Message (example) |
|------|------|-------------------|
| INVALID_JSON | 400 | Request body is not valid JSON |
| INVALID_OPERATION | 400 | Operation is required |
| UNKNOWN_OPERATION | 400 | Unknown operation "foo" |
| INVALID_ARITY | 400 | Operation "sqrt" expects 1 operand, got 2 |
| INVALID_OPERAND | 400 | Operands must be finite numbers |
| DIVIDE_BY_ZERO | 400 | Cannot divide by zero |
| NEGATIVE_SQRT | 400 | Cannot take the square root of a negative number |
| NON_FINITE_RESULT | 400 | Result is not a finite number |
| METHOD_NOT_ALLOWED | 405 | Method not allowed |
| INTERNAL | 500 | Internal server error |

## Frontend keypad state (useCalculator reducer)

| State field | Type | Meaning |
|-------------|------|---------|
| display | string | current entry / shown result |
| accumulator | number \| null | stored left operand for a pending binary op |
| pendingOp | string \| null | binary operation awaiting the right operand |
| overwrite | boolean | next digit replaces the display (after `=` or op) |
| error | string \| null | last error message |

Actions: `digit`, `decimal`, `binaryOp(op)`, `unaryOp(op)`, `equals`, `clear`, `negate`.
Binary ops call the API when a pending op already exists (chained evaluation); `equals`
resolves the pending op; unary ops call the API immediately on the current display.
