import { useCallback, useReducer } from 'react'
import { calculate as defaultCalculate, ApiError } from '../lib/api'
import type { OperationName } from '../types'
import { reducer, initialState } from './calculatorReducer'

// The calculate function is injected (defaults to the real API client) so tests
// can supply a fake without network or module mocking — Dependency Inversion at
// the hook boundary.
type CalculateFn = (operation: OperationName, operands: number[]) => Promise<number>

export function useCalculator(calculate: CalculateFn = defaultCalculate) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const inputDigit = useCallback((digit: string) => dispatch({ type: 'DIGIT', digit }), [])
  const inputDecimal = useCallback(() => dispatch({ type: 'DECIMAL' }), [])
  const clear = useCallback(() => dispatch({ type: 'CLEAR' }), [])
  const negate = useCallback(() => dispatch({ type: 'NEGATE' }), [])

  const currentValue = () => Number(state.display)

  const run = useCallback(
    async (
      operation: OperationName,
      operands: number[],
      resultType: 'RESULT' | 'UNARY_RESULT',
    ) => {
      dispatch({ type: 'LOADING' })
      try {
        const value = await calculate(operation, operands)
        dispatch({ type: resultType, value })
        return value
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Unexpected error'
        dispatch({ type: 'ERROR', message })
        return null
      }
    },
    [calculate],
  )

  // Choosing a binary operator evaluates any already-pending operation first
  // (so "2 + 3 × …" resolves 2 + 3 before applying ×), then stores the new
  // pending operator with the running result as its left operand.
  const chooseBinary = useCallback(
    async (operator: OperationName) => {
      if (state.operator && state.previous !== null && !state.overwrite) {
        const value = await run(state.operator, [state.previous, currentValue()], 'RESULT')
        if (value !== null) {
          dispatch({ type: 'SET_PENDING', operator, previous: value })
        }
        return
      }
      dispatch({ type: 'SET_PENDING', operator, previous: currentValue() })
    },
    // currentValue reads state.display; recreate when the relevant state changes.
    [state.operator, state.previous, state.overwrite, state.display, run],
  )

  // Unary operators apply immediately to the current entry.
  const applyUnary = useCallback(
    (operator: OperationName) => run(operator, [currentValue()], 'UNARY_RESULT'),
    [state.display, run],
  )

  // Equals resolves a pending binary operation using the current entry.
  const equals = useCallback(async () => {
    if (state.operator && state.previous !== null) {
      await run(state.operator, [state.previous, currentValue()], 'RESULT')
    }
  }, [state.operator, state.previous, state.display, run])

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
