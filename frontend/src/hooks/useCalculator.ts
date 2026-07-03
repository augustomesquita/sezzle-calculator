import { useCallback, useReducer } from 'react'
import { calculate as defaultCalculate, ApiError } from '../lib/api'
import type { OperationName } from '../types'
import {
  reducer,
  initialState,
  formatNumber,
  rightToken,
  toSuperscript,
  OPERATION_SYMBOLS,
  type CalculatorState,
} from './calculatorReducer'

// The calculate function is injected (defaults to the real API client) so tests
// can supply a fake without network or module mocking — Dependency Inversion at
// the hook boundary.
type CalculateFn = (operation: OperationName, operands: number[]) => Promise<number>

// Builds the completed-expression history line ("100 - 10% =", "2² =").
function historyLine(previous: number, operator: OperationName, state: CalculatorState): string {
  if (operator === 'power') {
    return `${formatNumber(previous)}${toSuperscript(state.entry)} =`
  }
  return `${formatNumber(previous)} ${OPERATION_SYMBOLS[operator]} ${rightToken(state)} =`
}

export function useCalculator(calculate: CalculateFn = defaultCalculate) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const inputDigit = useCallback((digit: string) => dispatch({ type: 'DIGIT', digit }), [])
  const inputDecimal = useCallback(() => dispatch({ type: 'DECIMAL' }), [])
  const clear = useCallback(() => dispatch({ type: 'CLEAR' }), [])
  const negate = useCallback(() => dispatch({ type: 'NEGATE' }), [])

  const currentValue = () => Number(state.entry)

  // Choosing a binary operator evaluates any already-pending operation first
  // (so "2 + 3 ×" resolves 2 + 3 before applying ×), then stores the new pending
  // operator with the running result as its left operand.
  const chooseBinary = useCallback(
    async (operator: OperationName) => {
      if (state.operator && state.previous !== null && !state.overwrite) {
        const left = state.previous
        const history = historyLine(left, state.operator, state)
        dispatch({ type: 'LOADING' })
        try {
          const value = await calculate(state.operator, [left, currentValue()])
          dispatch({ type: 'RESULT', value, history })
          dispatch({ type: 'SET_PENDING', operator, previous: value })
        } catch (err) {
          dispatch({ type: 'ERROR', message: errorMessage(err) })
        }
        return
      }
      dispatch({ type: 'SET_PENDING', operator, previous: currentValue() })
    },
    [state.operator, state.previous, state.overwrite, state.entry, state.percentLabel, calculate],
  )

  // Square root applies immediately to the current entry.
  const applyUnary = useCallback(
    async (operator: OperationName) => {
      const x = currentValue()
      dispatch({ type: 'LOADING' })
      try {
        const value = await calculate(operator, [x])
        const history = state.operator ? '' : `${OPERATION_SYMBOLS[operator]}(${formatNumber(x)}) =`
        dispatch({ type: 'UNARY_RESULT', value, history })
      } catch (err) {
        dispatch({ type: 'ERROR', message: errorMessage(err) })
      }
    },
    [state.entry, state.operator, calculate],
  )

  // Percentage is contextual (Google-style):
  //  - with a pending + or −, "b%" means b percent OF the left operand
  //    (previous × b/100), so "100 - 10%" = 100 - 10 = 90;
  //  - with a pending × or ÷, "b%" just means b/100;
  //  - with no pending op, "x%" means x/100.
  // The pending-op cases keep the operator and store the computed effective
  // right operand, while the expression still shows "<typed>%".
  const applyPercent = useCallback(async () => {
    const typed = currentValue()
    dispatch({ type: 'LOADING' })
    try {
      if (state.operator && state.previous !== null) {
        const fraction = await calculate('percentage', [typed]) // typed / 100
        const effective =
          state.operator === 'add' || state.operator === 'subtract'
            ? await calculate('multiply', [state.previous, fraction])
            : fraction
        dispatch({ type: 'PERCENT', value: effective, label: formatNumber(typed) })
      } else {
        const value = await calculate('percentage', [typed])
        dispatch({ type: 'UNARY_RESULT', value, history: `${formatNumber(typed)}% =` })
      }
    } catch (err) {
      dispatch({ type: 'ERROR', message: errorMessage(err) })
    }
  }, [state.operator, state.previous, state.entry, calculate])

  // Equals resolves a pending binary operation using the current entry and
  // records the completed expression in the history line.
  const equals = useCallback(async () => {
    if (state.operator === null || state.previous === null) return
    const history = historyLine(state.previous, state.operator, state)
    dispatch({ type: 'LOADING' })
    try {
      const value = await calculate(state.operator, [state.previous, currentValue()])
      dispatch({ type: 'RESULT', value, history })
    } catch (err) {
      dispatch({ type: 'ERROR', message: errorMessage(err) })
    }
  }, [state.operator, state.previous, state.entry, state.percentLabel, calculate])

  return {
    state,
    inputDigit,
    inputDecimal,
    clear,
    negate,
    chooseBinary,
    applyUnary,
    applyPercent,
    equals,
  }
}

function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : 'Unexpected error'
}
