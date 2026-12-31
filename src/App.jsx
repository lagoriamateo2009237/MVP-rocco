import { useCallback, useState } from 'react'
import { MotionConfig } from 'motion/react'
import EntradaRocco from './components/EntradaRocco.jsx'
import PanelMesas from './components/PanelMesas.jsx'

export default function App() {
  const [mostrarEntrada, setMostrarEntrada] = useState(true)
  const cerrarEntrada = useCallback(() => setMostrarEntrada(false), [])

  return (
    <MotionConfig reducedMotion="user">
      {mostrarEntrada ? (
        <EntradaRocco onTerminar={cerrarEntrada} />
      ) : (
        <>
          <header className="border-b border-carbon/10 bg-[#fcf9f1]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-3.5 sm:px-8">
              <div className="flex items-center gap-3">
                <img src="/fotos/rocco-perro.svg" alt="" width="48" height="48" className="size-12 rounded-full bg-[#f5edde] ring-1 ring-carbon/10" />
                <div>
                  <p className="font-display text-xl font-semibold leading-tight">Rocco Café</p>
                  <p className="text-xs text-carbon/70">Café de especialidad</p>
                </div>
              </div>
              <p className="text-xs font-medium text-carbon/70">Demo de salón</p>
            </div>
          </header>
          <PanelMesas />
        </>
      )}
    </MotionConfig>
  )
}
