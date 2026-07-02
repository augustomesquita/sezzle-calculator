interface DisplayProps {
  value: string
  error: string | null
  loading: boolean
}

// Presentational: shows the current value or, when present, the error message.
export default function Display({ value, error, loading }: DisplayProps) {
  return (
    <div className="px-5 pt-6 pb-4 bg-panel">
      <div
        className="min-h-[1.25rem] text-right text-sm text-red-400"
        role="alert"
        aria-live="polite"
      >
        {error ?? ' '}
      </div>
      <div
        className="text-right text-4xl font-light text-white break-all tabular-nums"
        data-testid="display"
        aria-busy={loading}
      >
        {value}
      </div>
    </div>
  )
}
