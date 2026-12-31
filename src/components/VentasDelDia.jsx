import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import Ticket from './Ticket.jsx'
import { fechaLocal, resumirVentas } from '../data/ventas.js'
import { fmt } from '../hooks/useMesas.js'

function mostrarFecha(dia) {
  return dia.split('-').reverse().join('/')
}

export default function VentasDelDia({ resumenHoy, ventas, ahora }) {
  const [periodo, setPeriodo] = useState('Día')
  const [fecha, setFecha] = useState('')
  const [exportacion, setExportacion] = useState('')
  const hoy = fechaLocal(ahora)
  const resumen = periodo === 'Día' && !fecha
    ? resumenHoy
    : resumirVentas(ventas, ahora, periodo, fecha || hoy)
  const { cobros, productos, unidades, cobrosSinDetalle } = resumen
  const reducirMovimiento = useReducedMotion()
  const maximo = productos[0]?.cantidad ?? 1

  async function descargarResumen() {
    setExportacion('cargando')
    try {
      const { crearResumenPdf } = await import('../data/resumenPdf.js')
      const { pdf, nombre } = await crearResumenPdf(resumen, periodo)
      await pdf.save(nombre, { returnPromise: true })
      setExportacion('')
    } catch {
      setExportacion('error')
    }
  }

  return (
    <section id="ventas-del-dia" aria-labelledby="titulo-ventas" className="scroll-mt-4 rounded-[1.75rem] border border-carbon/10 bg-[#fcf9f1] p-4 sm:p-6 lg:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-carbon/10 pb-4">
        <h2 id="titulo-ventas" className="font-display text-2xl font-semibold sm:text-3xl">Ventas y tickets</h2>
        <p className="text-sm text-carbon/75">
          {cobros.length} {cobros.length === 1 ? 'cobro' : 'cobros'} · {unidades} {unidades === 1 ? 'unidad registrada' : 'unidades registradas'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 py-4 text-sm">
        <div className="inline-flex rounded-full bg-papel p-1" role="group" aria-label="Período">
          {['Día', 'Semana', 'Mes'].map((opcion) => (
            <button key={opcion} onClick={() => setPeriodo(opcion)} aria-pressed={periodo === opcion}
              className="rounded-full px-3 py-2 font-medium aria-pressed:bg-azul-oscuro aria-pressed:text-white">
              {opcion}
            </button>
          ))}
        </div>
        <input type="date" aria-label="Fecha de referencia" value={fecha || hoy} max={hoy} min="1900-01-01"
          onChange={(evento) => {
            const campo = evento.target
            if (campo.validity.valid) setFecha(campo.value)
          }}
          className="min-w-0 rounded-xl border border-carbon/15 bg-white px-3 py-2 text-base" />
        <button onClick={() => { setFecha(''); setPeriodo('Día') }} className="py-2 text-azul-oscuro underline">Hoy</button>
        {periodo !== 'Día' && <p>{mostrarFecha(resumen.desde)} al {mostrarFecha(resumen.hasta)}</p>}
        <button type="button" onClick={descargarResumen} disabled={exportacion === 'cargando'}
          className="min-h-11 rounded-full bg-azul-oscuro px-4 font-semibold text-white hover:bg-azul-profundo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul disabled:opacity-60 sm:ml-auto">
          {exportacion === 'cargando' ? 'Preparando PDF…' : 'Descargar resumen PDF'}
        </button>
        {exportacion === 'error' && <p className="w-full text-sm" role="alert">No se pudo generar el PDF. Volvé a intentar.</p>}
      </div>
      <dl className="flex flex-wrap justify-between gap-4 rounded-2xl bg-azul-profundo px-5 py-4 text-sm text-white tabular-nums">
        <div><dt>Bruto</dt><dd className="text-lg">{fmt(resumen.bruto)}</dd></div>
        <div><dt>Descuentos</dt><dd className="text-lg">{fmt(resumen.descuentos)}</dd></div>
        <div><dt>Total cobrado</dt><dd className="text-xl font-semibold">{fmt(resumen.total)}</dd></div>
      </dl>
      <div className="grid gap-6 pt-4 md:grid-cols-2 md:gap-8">
        <div>
          <h3 className="font-display text-xl font-semibold">Productos vendidos</h3>
          {productos.length === 0 && (
            <p className="mt-3 text-sm text-carbon/75">
              {cobros.length ? 'Los cobros de este período se guardaron sin detalle.' : 'Los productos aparecen al cobrar un pedido.'}
            </p>
          )}
          {resumen.descuentos > 0 && <p className="mt-1 text-xs">Importes antes de descuentos.</p>}
          <ol className="mt-2 divide-y divide-carbon/10">
            {productos.map((producto) => (
              <li key={producto.nombre} className="py-3">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 break-words font-semibold">{producto.nombre}</span>
                  <span className="shrink-0 tabular-nums text-carbon/75">{producto.cantidad} u.</span>
                </div>
                <div className="mt-1.5 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-azul/12" aria-hidden="true">
                    <motion.div
                      className="h-full origin-left rounded-full bg-azul"
                      initial={reducirMovimiento ? false : { scaleX: 0 }}
                      animate={{ scaleX: producto.cantidad / maximo }}
                      transition={{ duration: reducirMovimiento ? 0 : 0.28, ease: 'easeOut' }}
                    />
                  </div>
                  <span className="min-w-18 shrink-0 text-right text-xs tabular-nums text-carbon/75">{fmt(producto.importe)}</span>
                </div>
              </li>
            ))}
          </ol>
          {cobrosSinDetalle > 0 && (
            <p className="mt-3 rounded-xl bg-papel px-3 py-2 text-xs leading-relaxed text-carbon/80">
              El total del período incluye {cobrosSinDetalle === 1 ? 'un cobro anterior sin detalle' : `${cobrosSinDetalle} cobros anteriores sin detalle`}.
            </p>
          )}
        </div>

        <div>
          <h3 className="font-display text-xl font-semibold">Tickets de venta</h3>
          {cobros.length === 0 ? (
            <p className="mt-3 text-sm text-carbon/75">Sin cobros en este período.</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {cobros.map((cobro) => (
                <li key={cobro.id}>
                  <Ticket venta={cobro} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
