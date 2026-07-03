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
  /** The number currently being typed, or the effective right operand / result. */
  entry: string
  /** Stored left-hand operand for a pending binary operation. */
  previous: number | null
  /** The pending binary operation awaiting its right-hand operand. */
  operator: OperationName | null
  /** When true, the next digit starts a fresh entry (replaces the entry). */
  overwrite: boolean
  /**
   * When a percentage was applied to the current right operand, this holds the
   * originally typed number (e.g. "10") so the expression can render it as
   * "10%" while `entry` holds the computed effective value.
   */
  percentLabel: string | null
  /** The completed-expression line shown above the main zone (e.g. "2 + 2 ="). */
  history: string
  /** Last error message, or null. */
  error: string | null
  /** True while a request is in flight. */
  loading: boolean
  /**
   * The operation + right operand of the last evaluation, so pressing "=" again
   * repeats it (Google behaviour: 2 + 3 = 5, = → 8, = → 11).
   */
  repeatOp: OperationName | null
  repeatOperand: number | null
}

export const initialState: CalculatorState = {
  entry: '0',
  previous: null,
  operator: null,
  overwrite: true,
  percentLabel: null,
  history: '',
  error: null,
  loading: false,
  repeatOp: null,
  repeatOperand: null,
}

export type CalculatorAction =
  | { type: 'DIGIT'; digit: string }
  | { type: 'DECIMAL' }
  | { type: 'BACKSPACE' }
  | { type: 'CLEAR' }
  | { type: 'NEGATE' }
  | { type: 'SET_PENDING'; operator: OperationName; previous: number }
  | { type: 'LOADING' }
  | { type: 'RESULT'; value: number; history: string; repeatOp: OperationName; repeatOperand: number }
  | { type: 'UNARY_RESULT'; value: number; history: string }
  | { type: 'PERCENT'; value: number; label: string }
  | { type: 'ERROR'; message: string }

export function reducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    case 'DIGIT': {
      if (state.overwrite) {
        return {
          ...state,
          entry: action.digit,
          overwrite: false,
          percentLabel: null,
          error: null,
          repeatOp: null,
          repeatOperand: null,
        }
      }
      const next = state.entry === '0' ? action.digit : state.entry + action.digit
      return { ...state, entry: next, percentLabel: null, error: null }
    }

    case 'DECIMAL': {
      if (state.overwrite) {
        return { ...state, entry: '0.', overwrite: false, percentLabel: null, error: null }
      }
      if (state.entry.includes('.')) return state
      return { ...state, entry: state.entry + '.', percentLabel: null, error: null }
    }

    case 'BACKSPACE': {
      // Only edits a number being typed; ignore while showing a result/operator.
      if (state.overwrite) return state
      const isShort = state.entry.length <= 1 || (state.entry.length === 2 && state.entry.startsWith('-'))
      const trimmed = isShort ? '0' : state.entry.slice(0, -1)
      return { ...state, entry: trimmed, overwrite: trimmed === '0', percentLabel: null, error: null }
    }

    case 'NEGATE': {
      if (state.entry === '0') return state
      const negated = state.entry.startsWith('-') ? state.entry.slice(1) : '-' + state.entry
      return { ...state, entry: negated, percentLabel: null }
    }

    case 'SET_PENDING':
      return {
        ...state,
        operator: action.operator,
        previous: action.previous,
        overwrite: true,
        percentLabel: null,
        error: null,
        repeatOp: null,
        repeatOperand: null,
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
        percentLabel: null,
        history: action.history,
        loading: false,
        error: null,
        repeatOp: action.repeatOp,
        repeatOperand: action.repeatOperand,
      }

    case 'UNARY_RESULT':
      // A unary op transforms the current entry but preserves any pending
      // binary operation (e.g. "9 + √16 =" must still add 9). History is only
      // set for a standalone unary (no pending binary), passed by the caller.
      return {
        ...state,
        entry: formatNumber(action.value),
        overwrite: true,
        percentLabel: null,
        history: action.history || state.history,
        loading: false,
        error: null,
        repeatOp: null,
        repeatOperand: null,
      }

    case 'PERCENT':
      // Percentage applied to the right operand of a pending binary op: keep the
      // pending op, store the computed effective value in entry, and remember
      // the typed number so the expression renders "<typed>%".
      return {
        ...state,
        entry: formatNumber(action.value),
        percentLabel: action.label,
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
        percentLabel: null,
        loading: false,
        repeatOp: null,
        repeatOperand: null,
      }

    case 'CLEAR':
      return initialState

    default:
      return state
  }
}

/** Placeholder shown for the exponent before it is typed (Google-style box). */
export const EXPONENT_PLACEHOLDER = '▫'

const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
  '.': '·',
}

/** Renders a number as Unicode superscript glyphs (e.g. "10" → "¹⁰"). */
export function toSuperscript(value: string): string {
  return [...value].map((c) => SUPERSCRIPT[c] ?? c).join('')
}

/** Renders the right-hand operand token, as "10%" when a percentage is applied. */
export function rightToken(state: CalculatorState): string {
  return state.percentLabel !== null ? `${state.percentLabel}%` : state.entry
}

/**
 * selectMainDisplay renders the large zone: the live expression while a binary
 * operation is pending ("2 +", then "2 + 2"), otherwise the current entry/result.
 * Exponentiation is rendered as a superscript ("2²"), with a box placeholder for
 * the exponent before it is typed ("2▫").
 */
export function selectMainDisplay(state: CalculatorState): string {
  if (state.operator !== null && state.previous !== null) {
    const left = formatNumber(state.previous)
    if (state.operator === 'power') {
      return state.overwrite ? `${left}${EXPONENT_PLACEHOLDER}` : `${left}${toSuperscript(state.entry)}`
    }
    const symbol = OPERATION_SYMBOLS[state.operator]
    const showRight = !state.overwrite || state.percentLabel !== null
    return showRight ? `${left} ${symbol} ${rightToken(state)}` : `${left} ${symbol}`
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
