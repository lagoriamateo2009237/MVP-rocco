import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useMesas, fmt, totalMesa } from '../hooks/useMesas.js'
import { PRODUCTOS, MEDIOS_PAGO } from '../data/menu.js'

export default function PanelMesas() {
  const salon = useMesas()
  const [activa, setActiva] = useState(null)
  const mesa = salon.mesas.find((m) => m.id === activa)

  const hoy = new Date().toDateString()
  const ventasHoy = salon.ventas.filter((v) => new Date(v.fecha).toDateString() === hoy)
  const totalHoy = ventasHoy.reduce((acc, v) => acc + v.total, 0)

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[1fr_380px]">
      <section>
        <div className="flex items-end justify-between gap-4 rounded-3xl bg-carbon px-6 py-5 text-crema">
          <div>
            <p className="text-xs tracking-widest text-crema/60">VENTAS DE HOY</p>
            <p className="mt-1 font-display text-3xl font-semibold">{fmt(totalHoy)}</p>
          </div>
          <p className="text-sm text-crema/70">{ventasHoy.length} {ventasHoy.length === 1 ? 'cobro' : 'cobros'}</p>
        </div>

        <h2 className="mt-8 font-display text-xl font-semibold">Mesas</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {salon.mesas.map((m) => (
            <TarjetaMesa key={m.id} mesa={m} activa={m.id === activa} onClick={() => setActiva(m.id)} />
          ))}
        </div>
      </section>

      <aside className="rounded-3xl bg-white p-5 ring-1 ring-carbon/10 lg:sticky lg:top-6 lg:self-start">
        {mesa ? (
          <Comanda mesa={mesa} salon={salon} />
        ) : (
          <p className="py-16 text-center text-sm text-carbon/55">Elegí una mesa para ver o cargar su pedido.</p>
        )}
      </aside>
    </div>
  )
}

function TarjetaMesa({ mesa, activa, onClick }) {
  const ocupada = mesa.estado === 'ocupada'
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      aria-pressed={activa}
      className={`rounded-2xl p-4 text-left ring-1 transition focus-visible:ring-2 focus-visible:ring-terracota ${
        activa ? 'bg-terracota text-crema ring-terracota' : ocupada ? 'bg-papel ring-carbon/10' : 'bg-white ring-carbon/10'
      }`}
    >
      <p className="font-display text-2xl font-semibold">{String(mesa.id).padStart(2, '0')}</p>
      <p className={`mt-1 text-xs ${activa ? 'text-crema/80' : 'text-carbon/55'}`}>
        {ocupada ? `${fmt(totalMesa(mesa))}` : 'Libre'}
      </p>
    </motion.button>
  )
}

function Comanda({ mesa, salon }) {
  const total = totalMesa(mesa)

  if (mesa.estado === 'libre') {
    return (
      <div className="py-10 text-center">
        <p className="font-display text-5xl font-light text-terracota">{String(mesa.id).padStart(2, '0')}</p>
        <p className="mt-2 text-sm text-carbon/60">Mesa libre</p>
        <button
          onClick={() => salon.abrir(mesa.id)}
          className="mt-6 rounded-full bg-terracota px-7 py-3 text-sm font-semibold text-crema transition hover:bg-terracota-oscuro focus-visible:ring-2 focus-visible:ring-carbon"
        >
          Abrir mesa
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h3 className="font-display text-xl font-semibold">Mesa {String(mesa.id).padStart(2, '0')}</h3>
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
                  layout
                  initial={{ opacity: 0, y: -4 }}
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
                    <BotonCantidad onClick={() => salon.agregar(mesa.id, PRODUCTOS.find((p) => p.nombre === i.nombre))} label={`agregar ${i.nombre}`} primario>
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
        <p className="text-[11px] font-semibold tracking-widest text-carbon/45">AGREGAR</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {PRODUCTOS.map((p) => (
            <button
              key={p.nombre}
              onClick={() => salon.agregar(mesa.id, p)}
              className="rounded-xl bg-papel px-3 py-2.5 text-left text-xs transition hover:bg-terracota/15 focus-visible:ring-2 focus-visible:ring-terracota"
            >
              <span className="block font-medium">{p.nombre}</span>
              <span className="text-carbon/55">{fmt(p.precio)}</span>
            </button>
          ))}
        </div>
      </div>

      {mesa.items.length > 0 && (
        <div className="mt-6 border-t border-carbon/10 pt-5">
          <p className="text-[11px] font-semibold tracking-widest text-carbon/45">COBRAR</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {MEDIOS_PAGO.map((medio) => (
              <button
                key={medio}
                onClick={() => salon.cobrar(mesa.id, medio)}
                className="rounded-full bg-carbon px-3 py-2.5 text-xs font-semibold text-crema transition hover:bg-carbon/85 focus-visible:ring-2 focus-visible:ring-terracota"
              >
                {medio}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => salon.liberar(mesa.id)}
        className="mt-5 w-full text-center text-xs text-carbon/50 underline underline-offset-4 transition hover:text-terracota"
      >
        Liberar mesa sin cobrar
      </button>
    </div>
  )
}

function BotonCantidad({ children, onClick, label, primario }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`grid h-9 w-9 place-items-center rounded-full shadow-sm ring-1 transition focus-visible:ring-2 focus-visible:ring-terracota ${
        primario ? 'bg-terracota text-crema ring-terracota hover:bg-terracota-oscuro' : 'bg-white text-carbon ring-carbon/15 hover:bg-papel'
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
