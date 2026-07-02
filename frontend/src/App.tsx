import TitleBar from './components/TitleBar'
import Calculator from './components/Calculator'

export default function App() {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <TitleBar />
      <Calculator />
    </div>
  )
}
