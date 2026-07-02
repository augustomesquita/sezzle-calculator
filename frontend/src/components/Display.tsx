interface DisplayProps {
  main: string
  history: string
  error: string | null
  loading: boolean
}

// Presentational: a small top line (completed expression, or the error) above
// the large main zone (the live expression / current result).
export default function Display({ main, history, error, loading }: DisplayProps) {
  return (
    <div className="flex-1 flex flex-col justify-end px-6 pt-6 pb-4 bg-card">
      <div
        className={`min-h-[1.5rem] text-right text-lg ${error ? 'text-brand-pink' : 'text-muted'}`}
        role={error ? 'alert' : undefined}
        aria-live="polite"
        data-testid="history"
      >
        {error ?? history ?? ' '}
      </div>
      <div
        className="text-right text-5xl md:text-6xl font-light text-content break-all tabular-nums"
        data-testid="display"
        aria-busy={loading}
      >
        {main}
      </div>
    </div>
  )
}
