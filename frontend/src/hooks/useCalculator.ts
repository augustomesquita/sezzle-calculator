import { useCallback, useReducer } from 'react'
import { calculate as defaultCalculate, ApiError } from '../lib/api'
import type { OperationName } from '../types'
import { reducer, initialState, formatNumber, OPERATION_SYMBOLS } from './calculatorReducer'

// The calculate function is injected (defaults to the real API client) so tests
// can supply a fake without network or module mocking — Dependency Inversion at
// the hook boundary.
type CalculateFn = (operation: OperationName, operands: number[]) => Promise<number>

// The history line shown after a unary op is applied on its own.
function unaryHistory(operation: OperationName, value: number): string {
  const x = formatNumber(value)
  if (operation === 'sqrt') return `√(${x}) =`
  if (operation === 'percentage') return `${x}% =`
  return `${OPERATION_SYMBOLS[operation]}(${x}) =`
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
        const right = currentValue()
        const history = `${formatNumber(left)} ${OPERATION_SYMBOLS[state.operator]} ${formatNumber(right)} =`
        dispatch({ type: 'LOADING' })
        try {
          const value = await calculate(state.operator, [left, right])
          dispatch({ type: 'RESULT', value, history })
          dispatch({ type: 'SET_PENDING', operator, previous: value })
        } catch (err) {
          dispatch({ type: 'ERROR', message: errorMessage(err) })
        }
        return
      }
      dispatch({ type: 'SET_PENDING', operator, previous: currentValue() })
    },
    [state.operator, state.previous, state.overwrite, state.entry, calculate],
  )

  // Unary operators apply immediately to the current entry.
  const applyUnary = useCallback(
    async (operator: OperationName) => {
      const x = currentValue()
      dispatch({ type: 'LOADING' })
      try {
        const value = await calculate(operator, [x])
        // Only record a history line when this is a standalone unary op.
        const history = state.operator ? '' : unaryHistory(operator, x)
        dispatch({ type: 'UNARY_RESULT', value, history })
      } catch (err) {
        dispatch({ type: 'ERROR', message: errorMessage(err) })
      }
    },
    [state.entry, state.operator, calculate],
  )

  // Equals resolves a pending binary operation using the current entry and
  // records the completed expression in the history line.
  const equals = useCallback(async () => {
    if (state.operator === null || state.previous === null) return
    const left = state.previous
    const right = currentValue()
    const history = `${formatNumber(left)} ${OPERATION_SYMBOLS[state.operator]} ${formatNumber(right)} =`
    dispatch({ type: 'LOADING' })
    try {
      const value = await calculate(state.operator, [left, right])
      dispatch({ type: 'RESULT', value, history })
    } catch (err) {
      dispatch({ type: 'ERROR', message: errorMessage(err) })
    }
  }, [state.operator, state.previous, state.entry, calculate])

  return {
    state,
    inputDigit,
    inputDecimal,
    clear,
    negate,
    chooseBinary,
    applyUnary,
    equals,
  }
}

function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : 'Unexpected error'
}
