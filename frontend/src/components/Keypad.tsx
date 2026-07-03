import type { ReactNode } from 'react'
import type { OperationName } from '../types'

interface KeypadProps {
  disabled: boolean
  onDigit: (digit: string) => void
  onDecimal: () => void
  onClear: () => void
  onNegate: () => void
  onBinary: (op: OperationName) => void
  onUnary: (op: OperationName) => void
  onPercent: () => void
  onEquals: () => void
}

type Variant = 'digit' | 'operator' | 'function' | 'equals'

const variantClass: Record<Variant, string> = {
  digit: 'bg-key text-content hover:bg-key-hover border border-black/5 dark:border-transparent',
  operator: 'bg-brand-purple text-white hover:bg-brand-purple-dark',
  function: 'bg-key text-brand-purple dark:text-brand-yellow hover:bg-key-hover border border-black/5 dark:border-transparent',
  equals: 'bg-brand-yellow text-zinc-900 hover:bg-brand-yellow-dark',
}

function Key({
  label,
  onClick,
  disabled,
  variant = 'digit',
  className = '',
}: {
  label: ReactNode
  onClick: () => void
  disabled: boolean
  variant?: Variant
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`h-full min-h-[3rem] rounded-lg text-2xl font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${variantClass[variant]} ${className}`}
    >
      {label}
    </button>
  )
}

// The keypad is purely presentational: it renders buttons and forwards intents
// to the handlers provided by Calculator. All state lives in useCalculator.
export default function Keypad({
  disabled,
  onDigit,
  onDecimal,
  onClear,
  onNegate,
  onBinary,
  onUnary,
  onPercent,
  onEquals,
}: KeypadProps) {
  const digit = (d: string) => (
    <Key label={d} onClick={() => onDigit(d)} disabled={disabled} />
  )

  return (
    <div className="flex-1 grid grid-cols-4 auto-rows-fr gap-2 p-3 bg-card">
      {/* Row 1 — functions */}
      <Key label="C" onClick={onClear} disabled={disabled} variant="function" />
      <Key label="±" onClick={onNegate} disabled={disabled} variant="function" />
      <Key label="√" onClick={() => onUnary('sqrt')} disabled={disabled} variant="function" />
      <Key label="%" onClick={onPercent} disabled={disabled} variant="function" />

      {/* Row 2 */}
      {digit('7')}
      {digit('8')}
      {digit('9')}
      <Key label="÷" onClick={() => onBinary('divide')} disabled={disabled} variant="operator" />

      {/* Row 3 */}
      {digit('4')}
      {digit('5')}
      {digit('6')}
      <Key label="×" onClick={() => onBinary('multiply')} disabled={disabled} variant="operator" />

      {/* Row 4 */}
      {digit('1')}
      {digit('2')}
      {digit('3')}
      <Key label="−" onClick={() => onBinary('subtract')} disabled={disabled} variant="operator" />

      {/* Row 5 */}
      {digit('0')}
      <Key label="." onClick={onDecimal} disabled={disabled} />
      <Key label="xʸ" onClick={() => onBinary('power')} disabled={disabled} variant="operator" />
      <Key label="+" onClick={() => onBinary('add')} disabled={disabled} variant="operator" />

      {/* Row 6 — equals spans the full width */}
      <Key label="=" onClick={onEquals} disabled={disabled} variant="equals" className="col-span-4" />
    </div>
  )
}
