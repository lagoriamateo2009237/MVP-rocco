import PanelMesas from './components/PanelMesas.jsx'

export default function App() {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-carbon/10 bg-crema/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
          <div>
            <p className="font-display text-xl font-semibold">Rocco Café</p>
            <p className="text-xs text-carbon/55">Panel de salón · demo</p>
          </div>
        </div>
      </header>
      <PanelMesas />
    </div>
  )
}
