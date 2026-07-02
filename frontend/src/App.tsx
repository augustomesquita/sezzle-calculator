import TitleBar from './components/TitleBar'
import Calculator from './components/Calculator'
import { useTheme } from './hooks/useTheme'

export default function App() {
  const { theme, toggle } = useTheme()

  return (
    // Center the calculator and cap its size on large screens so it reads as a
    // calculator card rather than stretching edge-to-edge. On small screens the
    // card grows to fill the viewport (minus a little padding).
    <div className="h-screen flex items-center justify-center p-2 sm:p-4 bg-surface overflow-hidden">
      <div className="w-full max-w-sm h-full max-h-[680px] flex flex-col overflow-hidden rounded-2xl border border-brand-purple/20 shadow-2xl shadow-brand-purple/10">
        <TitleBar theme={theme} onToggleTheme={toggle} />
        <Calculator />
      </div>
    </div>
  )
}
