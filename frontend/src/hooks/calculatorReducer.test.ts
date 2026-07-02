import { describe, it, expect } from 'vitest'
import { reducer, initialState, formatNumber, type CalculatorState } from './calculatorReducer'

const state = (overrides: Partial<CalculatorState> = {}): CalculatorState => ({
  ...initialState,
  ...overrides,
})

describe('calculatorReducer', () => {
  it('replaces the display on first digit (overwrite)', () => {
    const next = reducer(initialState, { type: 'DIGIT', digit: '7' })
    expect(next.display).toBe('7')
    expect(next.overwrite).toBe(false)
  })

  it('appends subsequent digits', () => {
    let s = reducer(initialState, { type: 'DIGIT', digit: '1' })
    s = reducer(s, { type: 'DIGIT', digit: '2' })
    expect(s.display).toBe('12')
  })

  it('does not stack a leading zero', () => {
    const s = reducer(state({ display: '0', overwrite: false }), { type: 'DIGIT', digit: '5' })
    expect(s.display).toBe('5')
  })

  it('adds a single decimal point only', () => {
    let s = reducer(state({ display: '3', overwrite: false }), { type: 'DECIMAL' })
    expect(s.display).toBe('3.')
    s = reducer(s, { type: 'DECIMAL' })
    expect(s.display).toBe('3.')
  })

  it('starts "0." when decimal pressed in overwrite mode', () => {
    const s = reducer(initialState, { type: 'DECIMAL' })
    expect(s.display).toBe('0.')
  })

  it('toggles sign with NEGATE', () => {
    let s = reducer(state({ display: '5', overwrite: false }), { type: 'NEGATE' })
    expect(s.display).toBe('-5')
    s = reducer(s, { type: 'NEGATE' })
    expect(s.display).toBe('5')
  })

  it('does not negate zero', () => {
    const s = reducer(initialState, { type: 'NEGATE' })
    expect(s.display).toBe('0')
  })

  it('stores a pending binary operation', () => {
    const s = reducer(state({ display: '9' }), { type: 'SET_PENDING', operator: 'add', previous: 9 })
    expect(s.operator).toBe('add')
    expect(s.previous).toBe(9)
    expect(s.overwrite).toBe(true)
  })

  it('RESULT clears pending state and shows the value', () => {
    const s = reducer(
      state({ operator: 'add', previous: 2, loading: true }),
      { type: 'RESULT', value: 5 },
    )
    expect(s.display).toBe('5')
    expect(s.operator).toBeNull()
    expect(s.previous).toBeNull()
    expect(s.loading).toBe(false)
  })

  it('UNARY_RESULT preserves the pending binary operation', () => {
    const s = reducer(
      state({ operator: 'add', previous: 9 }),
      { type: 'UNARY_RESULT', value: 4 },
    )
    expect(s.display).toBe('4')
    expect(s.operator).toBe('add')
    expect(s.previous).toBe(9)
  })

  it('ERROR keeps the calculator usable', () => {
    const s = reducer(
      state({ operator: 'divide', previous: 1, loading: true }),
      { type: 'ERROR', message: 'Cannot divide by zero' },
    )
    expect(s.error).toBe('Cannot divide by zero')
    expect(s.operator).toBeNull()
    expect(s.loading).toBe(false)
    expect(s.overwrite).toBe(true)
  })

  it('CLEAR resets to the initial state', () => {
    const s = reducer(state({ display: '123', operator: 'add', previous: 1 }), { type: 'CLEAR' })
    expect(s).toEqual(initialState)
  })
})

describe('formatNumber', () => {
  it('removes floating-point noise', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0.3')
  })
  it('keeps integers clean', () => {
    expect(formatNumber(1024)).toBe('1024')
  })
  it('renders non-finite as 0', () => {
    expect(formatNumber(Infinity)).toBe('0')
    expect(formatNumber(NaN)).toBe('0')
  })
})
