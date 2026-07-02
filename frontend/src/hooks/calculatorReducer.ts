import type { OperationName } from '../types'

// The reducer holds ALL calculator state transitions that are pure (no I/O),
// which makes the keypad logic exhaustively unit-testable without a backend.
// Async arithmetic lives in useCalculator, which dispatches RESULT / ERROR.

export interface CalculatorState {
  /** The value currently shown on the display. */
  display: string
  /** Stored left-hand operand for a pending binary operation. */
  previous: number | null
  /** The pending binary operation awaiting its right-hand operand. */
  operator: OperationName | null
  /** When true, the next digit starts a fresh entry (replaces the display). */
  overwrite: boolean
  /** Last error message, or null. */
  error: string | null
  /** True while a request is in flight. */
  loading: boolean
}

export const initialState: CalculatorState = {
  display: '0',
  previous: null,
  operator: null,
  overwrite: true,
  error: null,
  loading: false,
}

export type CalculatorAction =
  | { type: 'DIGIT'; digit: string }
  | { type: 'DECIMAL' }
  | { type: 'CLEAR' }
  | { type: 'NEGATE' }
  | { type: 'SET_PENDING'; operator: OperationName; previous: number }
  | { type: 'LOADING' }
  | { type: 'RESULT'; value: number }
  | { type: 'UNARY_RESULT'; value: number }
  | { type: 'ERROR'; message: string }

export function reducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    case 'DIGIT': {
      if (state.overwrite) {
        return { ...state, display: action.digit, overwrite: false, error: null }
      }
      const next = state.display === '0' ? action.digit : state.display + action.digit
      return { ...state, display: next, error: null }
    }

    case 'DECIMAL': {
      if (state.overwrite) {
        return { ...state, display: '0.', overwrite: false, error: null }
      }
      if (state.display.includes('.')) return state
      return { ...state, display: state.display + '.', error: null }
    }

    case 'NEGATE': {
      if (state.display === '0') return state
      const negated = state.display.startsWith('-')
        ? state.display.slice(1)
        : '-' + state.display
      return { ...state, display: negated }
    }

    case 'SET_PENDING':
      return {
        ...state,
        operator: action.operator,
        previous: action.previous,
        overwrite: true,
        error: null,
      }

    case 'LOADING':
      return { ...state, loading: true, error: null }

    case 'RESULT':
      return {
        ...state,
        display: formatNumber(action.value),
        previous: null,
        operator: null,
        overwrite: true,
        loading: false,
        error: null,
      }

    case 'UNARY_RESULT':
      // A unary op transforms the current entry but preserves any pending
      // binary operation (e.g. "9 + √16 =" must still add 9).
      return {
        ...state,
        display: formatNumber(action.value),
        overwrite: true,
        loading: false,
        error: null,
      }

    case 'ERROR':
      // Surface the error but keep the calculator usable: clear pending state
      // and let the next digit start fresh.
      return {
        ...state,
        error: action.message,
        previous: null,
        operator: null,
        overwrite: true,
        loading: false,
      }

    case 'CLEAR':
      return initialState

    default:
      return state
  }
}

/**
 * formatNumber renders a float without IEEE-754 display artifacts (e.g.
 * 0.1 + 0.2 → "0.3" rather than "0.30000000000000004") while preserving
 * meaningful precision.
 */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0'
  // Round-trip through 12 significant digits, then drop trailing zeros.
  return parseFloat(value.toPrecision(12)).toString()
}
