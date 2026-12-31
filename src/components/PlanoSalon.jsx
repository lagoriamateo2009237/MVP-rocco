import { useEffect, useRef, useState } from 'react'
import { PUESTOS } from '../salon/puestos.js'

export default function PlanoSalon({ mesas, activa, seleccionar, alFallar }) {
  const contenedor = useRef(null)
  const canvas = useRef(null)
  const escena = useRef(null)
  const [marcas, setMarcas] = useState([])

  useEffect(() => {
    let cancelado = false
    let limpiar = () => {}

    async function iniciar() {
      try {
        const { crearMaqueta } = await import('../salon/maqueta.js')
        if (cancelado) return
        const superficie = canvas.current
        const modelo = crearMaqueta(superficie)
        let frame = 0
        let momento = 0
        let visible = true
        const quieto = window.matchMedia('(prefers-reduced-motion: reduce)')
        const fallar = () => alFallar()

        function animar(ms) {
          frame = requestAnimationFrame(animar)
          if (ms - momento < 32) return
          momento = ms
          modelo.dibujar(ms / 1000)
        }

        function sincronizar() {
          cancelAnimationFrame(frame)
          if (visible && !document.hidden && !quieto.matches) frame = requestAnimationFrame(animar)
          else if (visible) modelo.dibujar(0)
        }

        const tamaño = new ResizeObserver(([entrada]) => {
          const { width, height } = entrada.contentRect
          if (width && height) {
            setMarcas(modelo.ajustar(width, height))
            modelo.dibujar(0)
          }
        })
        const enPantalla = new IntersectionObserver(([entrada]) => {
          visible = entrada.isIntersecting
          sincronizar()
        })
        limpiar = () => {
          escena.current = null
          cancelAnimationFrame(frame)
          tamaño.disconnect()
          enPantalla.disconnect()
          document.removeEventListener('visibilitychange', sincronizar)
          quieto.removeEventListener('change', sincronizar)
          superficie.removeEventListener('webglcontextlost', fallar)
          modelo.destruir()
        }

        escena.current = modelo
        tamaño.observe(contenedor.current)
        enPantalla.observe(contenedor.current)
        quieto.addEventListener('change', sincronizar)
        document.addEventListener('visibilitychange', sincronizar)
        superficie.addEventListener('webglcontextlost', fallar)
        sincronizar()
      } catch (error) {
        if (cancelado) return
        limpiar()
        alFallar()
      }
    }

    iniciar()
    return () => {
      cancelado = true
      limpiar()
    }
  }, [alFallar])

  useEffect(() => {
    escena.current?.actualizar(mesas, activa)
    escena.current?.dibujar(0)
  }, [mesas, activa, marcas])

  return (
    <div ref={contenedor} className="relative isolate aspect-[5/4] overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_55%_40%,#354f62_0%,#192d3b_63%,#132433_100%)] sm:aspect-[8/5]">
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      {marcas.length === 0 && (
        <p role="status" className="absolute inset-0 grid place-items-center text-sm text-white">Cargando plano…</p>
      )}
      {marcas.map(({ id, x, y }) => {
        const puesto = PUESTOS.find((lugar) => lugar.id === id)
        const ocupado = mesas.find((mesa) => mesa.id === id)?.estado === 'ocupada'
        return (
          <button
            key={id}
            type="button"
            aria-label={puesto.nombre + (ocupado ? ' · Ocupado' : ' · Libre')}
            aria-pressed={activa === id}
            onClick={() => seleccionar(id)}
            style={{ left: x + '%', top: y + '%' }}
            className={`group absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center sm:size-11 rounded-full outline-offset-0 focus-visible:outline-2 focus-visible:outline-white ${id >= 3 && id <= 6 ? (id % 2 ? 'max-sm:-mt-2' : 'max-sm:mt-2') : ''}`}
          >
            <span className={`flex min-w-7 justify-center rounded-md border px-1.5 py-1 font-mono text-[11px] leading-none font-bold shadow-md transition group-hover:scale-110 group-aria-pressed:border-[#ffe0ae] group-aria-pressed:bg-[#ffd696] group-aria-pressed:text-[#2c2318] ${
              ocupado ? 'border-[#83bbff] bg-[#1d4a80] text-white' : 'border-[#92c7aa] bg-[#183d33] text-[#e1fae9]'
            }`}>
              {puesto.corto}
            </span>
          </button>
        )
      })}
    </div>
  )
}
