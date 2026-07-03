import { describe, it, expect } from 'vitest'
import {
  reducer,
  initialState,
  formatNumber,
  selectMainDisplay,
  type CalculatorState,
} from './calculatorReducer'

const state = (overrides: Partial<CalculatorState> = {}): CalculatorState => ({
  ...initialState,
  ...overrides,
})

describe('calculatorReducer', () => {
  it('replaces the entry on first digit (overwrite)', () => {
    const next = reducer(initialState, { type: 'DIGIT', digit: '7' })
    expect(next.entry).toBe('7')
    expect(next.overwrite).toBe(false)
  })

  it('appends subsequent digits', () => {
    let s = reducer(initialState, { type: 'DIGIT', digit: '1' })
    s = reducer(s, { type: 'DIGIT', digit: '2' })
    expect(s.entry).toBe('12')
  })

  it('adds a single decimal point only', () => {
    let s = reducer(state({ entry: '3', overwrite: false }), { type: 'DECIMAL' })
    expect(s.entry).toBe('3.')
    s = reducer(s, { type: 'DECIMAL' })
    expect(s.entry).toBe('3.')
  })

  it('deletes the last character on BACKSPACE', () => {
    let s = reducer(state({ entry: '12', overwrite: false }), { type: 'BACKSPACE' })
    expect(s.entry).toBe('1')
    s = reducer(s, { type: 'BACKSPACE' })
    expect(s.entry).toBe('0')
    expect(s.overwrite).toBe(true)
  })

  it('ignores BACKSPACE while showing a result (overwrite)', () => {
    const s = reducer(state({ entry: '42', overwrite: true }), { type: 'BACKSPACE' })
    expect(s.entry).toBe('42')
  })

  it('toggles sign with NEGATE', () => {
    let s = reducer(state({ entry: '5', overwrite: false }), { type: 'NEGATE' })
    expect(s.entry).toBe('-5')
    s = reducer(s, { type: 'NEGATE' })
    expect(s.entry).toBe('5')
  })

  it('stores a pending binary operation', () => {
    const s = reducer(state({ entry: '9' }), { type: 'SET_PENDING', operator: 'add', previous: 9 })
    expect(s.operator).toBe('add')
    expect(s.previous).toBe(9)
    expect(s.overwrite).toBe(true)
  })

  it('RESULT shows the value and records the history line', () => {
    const s = reducer(
      state({ operator: 'add', previous: 2, loading: true }),
      { type: 'RESULT', value: 4, history: '2 + 2 =', repeatOp: 'add', repeatOperand: 2 },
    )
    expect(s.entry).toBe('4')
    expect(s.history).toBe('2 + 2 =')
    expect(s.operator).toBeNull()
    expect(s.previous).toBeNull()
    expect(s.loading).toBe(false)
  })

  it('UNARY_RESULT preserves a pending binary operation', () => {
    const s = reducer(
      state({ operator: 'add', previous: 9 }),
      { type: 'UNARY_RESULT', value: 4, history: '' },
    )
    expect(s.entry).toBe('4')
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
    const s = reducer(state({ entry: '123', operator: 'add', previous: 1 }), { type: 'CLEAR' })
    expect(s).toEqual(initialState)
  })
})

describe('PERCENT', () => {
  it('stores the effective value and remembers the typed label', () => {
    const s = reducer(
      state({ entry: '10', previous: 100, operator: 'subtract', loading: true }),
      { type: 'PERCENT', value: 10, label: '10' },
    )
    expect(s.entry).toBe('10') // effective right operand
    expect(s.percentLabel).toBe('10')
    expect(s.operator).toBe('subtract') // pending op preserved
    expect(s.loading).toBe(false)
  })

  it('a subsequent digit clears the percent label', () => {
    let s = reducer(
      state({ entry: '10', previous: 100, operator: 'subtract', percentLabel: '10' }),
      { type: 'DIGIT', digit: '5' },
    )
    expect(s.percentLabel).toBeNull()
    expect(s.entry).toBe('5')
  })
})

describe('selectMainDisplay', () => {
  it('shows the entry when no operation is pending', () => {
    expect(selectMainDisplay(state({ entry: '42' }))).toBe('42')
  })

  it('shows "left op" right after choosing an operator', () => {
    expect(selectMainDisplay(state({ entry: '2', previous: 2, operator: 'add', overwrite: true }))).toBe('2 +')
  })

  it('shows the full expression while typing the second operand', () => {
    expect(
      selectMainDisplay(state({ entry: '3', previous: 2, operator: 'add', overwrite: false })),
    ).toBe('2 + 3')
  })

  it('renders the right operand as a percentage when applied', () => {
    expect(
      selectMainDisplay(
        state({ entry: '10', previous: 100, operator: 'subtract', overwrite: true, percentLabel: '10' }),
      ),
    ).toBe('100 − 10%')
  })
})

describe('formatNumber', () => {
  it('removes floating-point noise', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0.3')
  })
  it('renders non-finite as 0', () => {
    expect(formatNumber(Infinity)).toBe('0')
  })
})
