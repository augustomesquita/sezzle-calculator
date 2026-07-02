interface DisplayProps {
  value: string
  error: string | null
  loading: boolean
}

// Presentational: shows the current value or, when present, the error message.
export default function Display({ value, error, loading }: DisplayProps) {
  return (
    <div className="flex-1 flex flex-col justify-end px-6 pt-6 pb-4 bg-card">
      <div
        className="min-h-[1.25rem] text-right text-base text-brand-pink"
        role="alert"
        aria-live="polite"
      >
        {error ?? ' '}
      </div>
      <div
        className="text-right text-6xl md:text-7xl font-light text-content break-all tabular-nums"
        data-testid="display"
        aria-busy={loading}
      >
        {value}
      </div>
    </div>
  )
}
