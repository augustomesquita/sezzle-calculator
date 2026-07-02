import type { OperationName } from '../types'

// The reducer holds ALL calculator state transitions that are pure (no I/O),
// which makes the keypad logic exhaustively unit-testable without a backend.
// Async arithmetic lives in useCalculator, which dispatches RESULT / ERROR.

// Symbols used when rendering an expression (main zone + history line).
export const OPERATION_SYMBOLS: Record<OperationName, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
  power: '^',
  sqrt: '√',
  percentage: '%',
}

export interface CalculatorState {
  /** The number currently being typed, or the last result. */
  entry: string
  /** Stored left-hand operand for a pending binary operation. */
  previous: number | null
  /** The pending binary operation awaiting its right-hand operand. */
  operator: OperationName | null
  /** When true, the next digit starts a fresh entry (replaces the entry). */
  overwrite: boolean
  /** The completed-expression line shown above the main zone (e.g. "2 + 2 ="). */
  history: string
  /** Last error message, or null. */
  error: string | null
  /** True while a request is in flight. */
  loading: boolean
}

export const initialState: CalculatorState = {
  entry: '0',
  previous: null,
  operator: null,
  overwrite: true,
  history: '',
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
  | { type: 'RESULT'; value: number; history: string }
  | { type: 'UNARY_RESULT'; value: number; history: string }
  | { type: 'ERROR'; message: string }

export function reducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    case 'DIGIT': {
      if (state.overwrite) {
        return { ...state, entry: action.digit, overwrite: false, error: null }
      }
      const next = state.entry === '0' ? action.digit : state.entry + action.digit
      return { ...state, entry: next, error: null }
    }

    case 'DECIMAL': {
      if (state.overwrite) {
        return { ...state, entry: '0.', overwrite: false, error: null }
      }
      if (state.entry.includes('.')) return state
      return { ...state, entry: state.entry + '.', error: null }
    }

    case 'NEGATE': {
      if (state.entry === '0') return state
      const negated = state.entry.startsWith('-') ? state.entry.slice(1) : '-' + state.entry
      return { ...state, entry: negated }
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
        entry: formatNumber(action.value),
        previous: null,
        operator: null,
        overwrite: true,
        history: action.history,
        loading: false,
        error: null,
      }

    case 'UNARY_RESULT':
      // A unary op transforms the current entry but preserves any pending
      // binary operation (e.g. "9 + √16 =" must still add 9). History is only
      // set for a standalone unary (no pending binary), passed by the caller.
      return {
        ...state,
        entry: formatNumber(action.value),
        overwrite: true,
        history: action.history || state.history,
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
 * selectMainDisplay renders the large zone: the live expression while a binary
 * operation is pending ("2 +", then "2 + 2"), otherwise the current entry/result.
 */
export function selectMainDisplay(state: CalculatorState): string {
  if (state.operator !== null && state.previous !== null) {
    const left = formatNumber(state.previous)
    const symbol = OPERATION_SYMBOLS[state.operator]
    return state.overwrite ? `${left} ${symbol}` : `${left} ${symbol} ${state.entry}`
  }
  return state.entry
}

/**
 * formatNumber renders a float without IEEE-754 display artifacts (e.g.
 * 0.1 + 0.2 → "0.3" rather than "0.30000000000000004") while preserving
 * meaningful precision.
 */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0'
  return parseFloat(value.toPrecision(12)).toString()
}
