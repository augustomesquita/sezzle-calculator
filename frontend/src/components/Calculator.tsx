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
    clear,
    negate,
    chooseBinary,
    applyUnary,
    applyPercent,
    equals,
  } = useCalculator(calculate)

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
