import TitleBar from './components/TitleBar'
import Calculator from './components/Calculator'

export default function App() {
  return (
    // Center the calculator and cap its size on large screens so it reads as a
    // calculator card rather than stretching edge-to-edge. On small screens the
    // card grows to fill the viewport (minus a little padding).
    <div className="h-screen flex items-center justify-center p-2 sm:p-4 bg-zinc-950 overflow-hidden">
      <div className="w-full max-w-sm h-full max-h-[680px] flex flex-col overflow-hidden rounded-2xl border border-black/40 shadow-2xl">
        <TitleBar />
        <Calculator />
      </div>
    </div>
  )
}
