import PanelMesas from './components/PanelMesas.jsx'

export default function App() {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-carbon/10 bg-crema/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-3.5 sm:px-8">
          <img src="/fotos/logo-rocco.png" alt="Logo de Rocco Café" className="h-12 w-12 rounded-full shadow-sm ring-1 ring-carbon/10" />
          <div>
            <p className="font-display text-xl font-semibold leading-tight">Rocco Café</p>
            <p className="text-xs text-carbon/55">Café de especialidad · Mascarello 30 · Panel de salón (demo)</p>
          </div>
        </div>
      </header>
      <PanelMesas />
    </div>
  )
}
