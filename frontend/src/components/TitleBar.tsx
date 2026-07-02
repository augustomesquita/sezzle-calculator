import { Minus, Square, X, Calculator as CalcIcon } from 'lucide-react'

// Custom window chrome for the Electron desktop build (frameless window). The
// `drag-region` class marks the draggable area; the buttons are `no-drag` so
// they stay clickable. In the browser, window.desktop is undefined, so the
// controls no-op harmlessly and the CSS app-region hints are ignored.
export default function TitleBar() {
  const desktop = typeof window !== 'undefined' ? window.desktop : undefined

  return (
    <header className="drag-region flex items-center justify-between h-10 px-3 bg-panel border-b border-black/40 select-none">
      <div className="flex items-center gap-2 text-zinc-300">
        <CalcIcon size={16} className="text-emerald-400" />
        <span className="text-sm font-medium tracking-wide">Calculator</span>
      </div>

      <div className="no-drag flex items-center gap-1">
        <button
          type="button"
          aria-label="Minimize"
          onClick={() => desktop?.minimize()}
          className="w-8 h-7 grid place-items-center rounded text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          aria-label="Maximize"
          onClick={() => desktop?.maximize()}
          className="w-8 h-7 grid place-items-center rounded text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
        >
          <Square size={12} />
        </button>
        <button
          type="button"
          aria-label="Close"
          onClick={() => desktop?.close()}
          className="w-8 h-7 grid place-items-center rounded text-zinc-400 hover:bg-red-600 hover:text-white transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </header>
  )
}
