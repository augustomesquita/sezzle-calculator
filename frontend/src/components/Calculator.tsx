import { useEffect } from 'react'
import { useCalculator } from '../hooks/useCalculator'
import { selectMainDisplay } from '../hooks/calculatorReducer'
import type { calculate } from '../lib/api'
import Display from './Display'
import Keypad from './Keypad'

// Calculator wires the useCalculator hook to the Display and Keypad. The
// calculate dependency is optional and injected only in tests.
interface CalculatorProps {
  calculate?: typeof calculate
}

export default function Calculator({ calculate }: CalculatorProps) {
  const {
    state,
    inputDigit,
    inputDecimal,
    backspace,
    clear,
    negate,
    chooseBinary,
    applyUnary,
    applyPercent,
    equals,
  } = useCalculator(calculate)

  // Keyboard support, including the numeric keypad (Numpad keys report the same
  // event.key as the main-row keys, so no special-casing is needed).
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return // leave shortcuts alone
      const k = e.key
      if (k >= '0' && k <= '9') {
        inputDigit(k)
        return
      }
      switch (k) {
        case '.':
        case ',':
          inputDecimal()
          break
        case '+':
          chooseBinary('add')
          break
        case '-':
          chooseBinary('subtract')
          break
        case '*':
          chooseBinary('multiply')
          break
        case '/':
          e.preventDefault() // '/' opens quick-find in some browsers
          chooseBinary('divide')
          break
        case '^':
          chooseBinary('power')
          break
        case '%':
          applyPercent()
          break
        case '=':
        case 'Enter':
          e.preventDefault()
          equals()
          break
        case 'Backspace':
          e.preventDefault()
          backspace()
          break
        case 'Escape':
          clear()
          break
        default:
          return
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [inputDigit, inputDecimal, backspace, clear, chooseBinary, applyPercent, equals])

  return (
    <main className="flex-1 flex flex-col bg-card">
      <Display
        main={selectMainDisplay(state)}
        history={state.history}
        error={state.error}
        loading={state.loading}
      />
      <Keypad
        disabled={state.loading}
        onDigit={inputDigit}
        onDecimal={inputDecimal}
        onClear={clear}
        onNegate={negate}
        onBinary={chooseBinary}
        onUnary={applyUnary}
        onPercent={applyPercent}
        onEquals={equals}
      />
    </main>
  )
}
