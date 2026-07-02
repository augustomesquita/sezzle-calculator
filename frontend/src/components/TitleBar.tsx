import { Calculator as CalcIcon, Sun, Moon } from 'lucide-react'
import type { Theme } from '../hooks/useTheme'

interface TitleBarProps {
  theme: Theme
  onToggleTheme: () => void
}

// Slim branded header: brand on the left, theme toggle on the right.
export default function TitleBar({ theme, onToggleTheme }: TitleBarProps) {
  const isDark = theme === 'dark'
  return (
    <header className="flex items-center justify-between h-10 px-3 bg-card border-b border-black/10 dark:border-black/40 select-none">
      <div className="flex items-center gap-2 text-content">
        <CalcIcon size={16} className="text-brand-purple" />
        <span className="text-sm font-medium tracking-wide">Calculator</span>
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Light mode' : 'Dark mode'}
        className="w-8 h-7 grid place-items-center rounded text-muted hover:text-brand-purple hover:bg-brand-purple/10 transition-colors"
      >
        {isDark ? <Sun size={15} /> : <Moon size={15} />}
      </button>
    </header>
  )
}
