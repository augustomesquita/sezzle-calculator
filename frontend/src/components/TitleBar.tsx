import { Calculator as CalcIcon } from 'lucide-react'

// Slim branded header for the web app.
export default function TitleBar() {
  return (
    <header className="flex items-center h-10 px-3 bg-panel border-b border-black/40 select-none">
      <div className="flex items-center gap-2 text-zinc-200">
        <CalcIcon size={16} className="text-brand-purple" />
        <span className="text-sm font-medium tracking-wide">Calculator</span>
      </div>
    </header>
  )
}
