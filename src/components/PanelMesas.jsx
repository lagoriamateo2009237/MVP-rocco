import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { useMesas, fmt, totalMesa } from '../hooks/useMesas.js'
import Cobro from './Cobro.jsx'
import PlanoSalon from './PlanoSalon.jsx'
import { nombrePuesto } from '../salon/puestos.js'
import { PRODUCTOS } from '../data/menu.js'
import { formatoFecha, resumirVentas } from '../data/ventas.js'
import VentasDelDia from './VentasDelDia.jsx'

export default function PanelMesas() {
  const salon = useMesas()
  const [activa, setActiva] = useState(null)
  const [verPlano, setVerPlano] = useState(true)
  const [planoFallido, setPlanoFallido] = useState(false)
  const mostrarLista = useCallback(() => {
    setPlanoFallido(true)
    setVerPlano(false)
  }, [])
  const [ahora, setAhora] = useState(() => new Date())
  const comanda = useRef(null)
  const reducirMovimiento = useReducedMotion()
  const mesa = salon.mesas.find((m) => m.id === activa) ?? salon.paraLlevar.find((p) => p.id === activa)
  const resumen = resumirVentas(salon.ventas, ahora)
  const mesasOcupadas = salon.mesas.filter((m) => m.estado === 'ocupada').length

  useEffect(() => {
    const actualizarFecha = () => setAhora(new Date())
    const intervalo = window.setInterval(actualizarFecha, 15_000)
    window.addEventListener('focus', actualizarFecha)
    return () => {
      window.clearInterval(intervalo)
      window.removeEventListener('focus', actualizarFecha)
    }
  }, [])

  function seleccionarPedido(id) {
    setActiva(id)
    if (window.matchMedia('(width < 64rem)').matches) {
      comanda.current.focus({ preventScroll: true })
      comanda.current.scrollIntoView({ behavior: reducirMovimiento ? 'instant' : 'smooth' })
    }
  }

  function cobrar(id, medio, tipo, entrada) {
    salon.cobrar(id, medio, tipo, entrada)
    setAhora(new Date())
  }

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-5 sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
      <section aria-labelledby="titulo-salon">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4">
          <div>
            <p className="text-xs font-medium text-carbon/70 first-letter:uppercase">{formatoFecha.format(ahora)}</p>
            <h1 id="titulo-salon" className="font-display text-4xl font-semibold">Salón</h1>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <div role="status">
              <p className="text-xs text-carbon/70">Ventas de hoy</p>
              <p className="font-display text-xl font-semibold tabular-nums">{fmt(resumen.total)}</p>
            </div>
            <a href="#ventas-del-dia" className="rounded-full border border-azul/25 px-3 py-2 text-xs font-semibold text-azul-oscuro hover:bg-azul/10">
              Ver ventas <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <section aria-label="Ubicaciones del salón" className="rounded-3xl border border-carbon/10 bg-[#fcf9f1] p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-carbon/80">{mesasOcupadas} de {salon.mesas.length} puestos ocupados</p>
            {!planoFallido && (
              <div role="group" aria-label="Vista del salón" className="flex rounded-full bg-papel p-1 text-xs font-semibold">
                <button type="button" aria-pressed={verPlano} onClick={() => setVerPlano(true)}
                  className="rounded-full px-3 py-2 aria-pressed:bg-azul-oscuro aria-pressed:text-white">
                  Plano 3D
                </button>
                <button type="button" aria-pressed={!verPlano} onClick={() => setVerPlano(false)}
                  className="rounded-full px-3 py-2 aria-pressed:bg-azul-oscuro aria-pressed:text-white">
                  Lista
                </button>
              </div>
            )}
          </div>
          {verPlano ? (
            <>
              <PlanoSalon mesas={salon.mesas} activa={activa} seleccionar={seleccionarPedido} alFallar={mostrarLista} />
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-carbon/80">
                <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#53735d]" /> Libre</span>
                <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-azul" /> Ocupado</span>
                <span>V · Ventana</span>
                <span>E · Entrada</span>
              </div>
            </>
          ) : (
            <>
              {planoFallido && <p role="status" className="mb-3 text-sm text-carbon/70">Plano 3D no disponible. Seleccioná un puesto en la lista.</p>}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {salon.mesas.map((m) => (
                  <TarjetaMesa key={m.id} mesa={m} activa={m.id === activa} onClick={() => seleccionarPedido(m.id)} />
                ))}
              </div>
            </>
          )}
        </section>

        <section aria-labelledby="titulo-llevar" className="mt-5 rounded-3xl border border-azul/20 bg-[#e4ebfa] p-4 text-azul-profundo">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="titulo-llevar" className="flex items-center gap-2 font-display text-xl font-semibold">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 7h16l-1-3h-2l-1-2H8L7 4H5zM6 7l2 15h8l2-15M7 11h10M8 17h8" />
              </svg>
              Para llevar
            </h2>
            <button
              onClick={() => seleccionarPedido(salon.nuevoParaLlevar())}
              className="min-h-11 rounded-full bg-azul-oscuro px-4 text-sm font-semibold text-white hover:bg-azul-profundo"
            >
              + Nuevo pedido
            </button>
          </div>
          {salon.paraLlevar.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {salon.paraLlevar.map((pedido) => (
                <button
                  key={pedido.id}
                  onClick={() => seleccionarPedido(pedido.id)}
                  aria-pressed={pedido.id === activa}
                  className="min-h-11 rounded-xl bg-white px-3 py-2 text-sm tabular-nums aria-pressed:bg-azul-profundo aria-pressed:text-white"
                >
                  <strong>#{pedido.numero}</strong> · {fmt(totalMesa(pedido))}
                </button>
              ))}
            </div>
          )}
        </section>

      </section>

      <section ref={comanda} id="comanda" tabIndex={-1} aria-labelledby="titulo-comanda" className="min-w-0 scroll-mt-4 rounded-[1.75rem] border border-carbon/10 bg-[#fcf9f1] p-4 focus-visible:outline-2 focus-visible:outline-azul sm:p-5 lg:self-stretch">
        <h2 id="titulo-comanda" className="border-b border-carbon/10 pb-3 font-display text-2xl font-semibold">Comanda</h2>
        {mesa ? (
          <Comanda key={mesa.id + mesa.estado} mesa={mesa} salon={salon} cobrar={cobrar} reducirMovimiento={reducirMovimiento} />
        ) : (
          <div className="px-3 py-14 text-center lg:py-24">
            <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="mx-auto size-14 text-azul-oscuro" aria-hidden="true">
              <path d="M10 21h24v5a12 12 0 0 1-24 0v-5Zm24 2h4a4 4 0 0 1 0 8h-4M7 41h31M17 16c-4-4 4-5 0-10m8 10c-4-4 4-5 0-10" />
            </svg>
            <p className="mt-4 text-sm text-carbon/75">Elegí un puesto o creá un pedido para llevar.</p>
          </div>
        )}
      </section>

      <VentasDelDia resumenHoy={resumen} ventas={salon.ventas} ahora={ahora} />
    </main>
  )
}

function TarjetaMesa({ mesa, activa, onClick }) {
  const ocupada = mesa.estado === 'ocupada'
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      aria-pressed={activa}
      className={`min-w-0 rounded-2xl p-3 text-left ring-1 transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul sm:p-4 ${
        activa ? 'bg-azul-oscuro text-white ring-azul-oscuro' : ocupada ? 'bg-[#dce6fc] ring-azul/25 hover:ring-azul' : 'bg-[#fcf9f1] ring-carbon/10 hover:ring-azul'
      }`}
    >
      <span className="font-display text-lg font-semibold">{nombrePuesto(mesa.id)}</span>
      <span className={`mt-2 flex items-center gap-1.5 text-xs ${activa ? 'text-white/90' : 'text-carbon/80'}`}>
        <span className={`size-1.5 shrink-0 rounded-full ${activa ? 'bg-white' : ocupada ? 'bg-azul' : 'bg-[#53735d]'}`} aria-hidden="true" />
        {ocupada ? 'Ocupado' : 'Libre'}
      </span>
      {ocupada && <span className="mt-1 block text-xs font-semibold tabular-nums">{fmt(totalMesa(mesa))}</span>}
    </motion.button>
  )
}

function normalizar(texto) {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

function Comanda({ mesa, salon, cobrar, reducirMovimiento }) {
  const total = totalMesa(mesa)
  const [busqueda, setBusqueda] = useState('')
  const filtro = normalizar(busqueda)
  const productos = PRODUCTOS.filter((p) => normalizar(p.nombre + ' ' + p.categoria).includes(filtro))

  if (mesa.estado === 'libre') {
    return (
      <div className="py-10 text-center">
        <p className="font-display text-3xl font-semibold text-azul">{nombrePuesto(mesa.id)}</p>
        <p className="mt-2 text-sm text-carbon/60">Puesto libre</p>
        <button
          onClick={() => salon.abrir(mesa.id)}
          className="mt-6 rounded-full bg-azul px-7 py-3 text-sm font-semibold text-crema transition hover:bg-azul-oscuro focus-visible:ring-2 focus-visible:ring-carbon"
        >
          {mesa.id <= 2 ? 'Abrir mesa' : 'Abrir puesto'}
        </button>
      </div>
    )
  }

  return (
    <div className="pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <h3 className="font-display text-xl font-semibold">
          {mesa.numero ? 'Para llevar #' + mesa.numero : nombrePuesto(mesa.id)}
        </h3>
        <span className="font-display text-lg font-semibold">{fmt(total)}</span>
      </div>

      <div className="mt-4">
        <p className="text-[11px] font-semibold tracking-widest text-carbon/45">PEDIDO</p>
        {mesa.items.length === 0 ? (
          <p className="mt-2 rounded-2xl bg-papel px-4 py-5 text-center text-sm text-carbon/55">Todavía no hay pedidos.</p>
        ) : (
          <ul className="mt-2 divide-y divide-carbon/10">
            <AnimatePresence initial={false}>
              {mesa.items.map((i) => (
                <motion.li
                  key={i.nombre}
                  layout="position"
                  initial={reducirMovimiento ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-[1fr_auto] items-center gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{i.nombre}</p>
                    <p className="text-xs text-carbon/50">{fmt(i.precio * i.cant)}</p>
                  </div>
                  <div className="grid grid-cols-[2.25rem_1.5rem_2.25rem] items-center gap-0.5">
                    <BotonCantidad onClick={() => salon.quitar(mesa.id, i.nombre)} label={`quitar ${i.nombre}`}>
                      <IconoMenos />
                    </BotonCantidad>
                    <span className="text-center text-sm font-semibold tabular-nums">{i.cant}</span>
                    <BotonCantidad onClick={() => salon.agregar(mesa.id, i)} label={`agregar ${i.nombre}`} primario>
                      <IconoMas />
                    </BotonCantidad>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <div className="mt-5">
        <input
          type="search"
          aria-label="Buscar producto o categoría"
          placeholder="Buscar producto o categoría"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          className="w-full rounded-xl border border-carbon/20 bg-white px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-azul"
        />
        {productos.length === 0 && (
          <p role="status" className="mt-3 text-sm">
            Sin resultados. <button onClick={() => setBusqueda('')} className="text-azul-oscuro underline">Ver todos</button>
          </p>
        )}
        <div className="mt-2 grid grid-cols-2 gap-2">
          {productos.map((p) => (
            <button
              key={p.nombre}
              onClick={() => salon.agregar(mesa.id, p)}
              className="rounded-xl bg-papel px-3 py-2.5 text-left text-xs transition hover:bg-azul/15 focus-visible:ring-2 focus-visible:ring-azul"
            >
              <span className="block font-medium">{p.nombre}</span>
              <span className="text-carbon/70">{fmt(p.precio)}</span>
            </button>
          ))}
        </div>
      </div>

      {mesa.items.length > 0 && (
        <Cobro subtotal={total} confirmar={(medio, tipo, entrada) => cobrar(mesa.id, medio, tipo, entrada)} />
      )}

      <button
        onClick={() => {
          if (mesa.numero && mesa.items.length && !window.confirm('¿Cancelar el pedido #' + mesa.numero + ' sin cobrar?')) return
          salon.liberar(mesa.id)
        }}
        className="mt-5 w-full text-center text-xs text-carbon/50 underline underline-offset-4 transition hover:text-azul"
      >
        {mesa.numero ? 'Cancelar pedido para llevar' : 'Liberar puesto sin cobrar'}
      </button>
    </div>
  )
}

function BotonCantidad({ children, onClick, label, primario }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`grid h-9 w-9 place-items-center rounded-full shadow-sm ring-1 transition focus-visible:ring-2 focus-visible:ring-azul ${
        primario ? 'bg-azul text-crema ring-azul hover:bg-azul-oscuro' : 'bg-white text-carbon ring-carbon/15 hover:bg-papel'
      }`}
    >
      {children}
    </button>
  )
}

function IconoMenos() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <path d="M5 12h14" />
    </svg>
  )
}

function IconoMas() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}
