import { useState } from 'react'
import { imprimirTicket } from './imprimirTicket.js'
import { fechaHora } from '../data/ventas.js'
import { fmt } from '../hooks/useMesas.js'

function guardarTicket(id, lineas) {
  const archivo = new Blob([lineas.join('\n')], { type: 'text/plain;charset=utf-8' })
  const enlace = document.createElement('a')
  enlace.href = URL.createObjectURL(archivo)
  enlace.download = 'Rocco-ticket-' + id + '.txt'
  enlace.click()
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000)
}

export default function Ticket({ venta }) {
  const [errorImpresion, setErrorImpresion] = useState(false)
  const { id, mesa, apertura, fecha, medio, items, total, descuento = 0 } = venta
  const titulo = venta.numeroParaLlevar
    ? 'Para llevar #' + venta.numeroParaLlevar
    : venta.ubicacion ?? 'Mesa ' + String(mesa).padStart(2, '0')
  const rebaja = venta.tipo === 'porcentaje' ? 'Descuento (' + venta.valor.toLocaleString('es-AR') + ' %)' : 'Descuento'
  const datos = [
    ['Apertura', fechaHora(apertura)],
    ['Cobro', fechaHora(fecha)],
    ['Medio de pago', medio],
  ]
  const importes = [
    ['Subtotal', fmt(venta.subtotal ?? total)],
    [rebaja, descuento ? '− ' + fmt(descuento) : 'Sin descuento'],
    ['Total cobrado', fmt(total)],
  ]
  const detalle = items?.map((item) => [
    item.cant + ' × ' + item.nombre + ' (' + fmt(item.precio) + ' c/u)',
    fmt(item.cant * item.precio),
  ]) ?? [['Sin detalle de productos', '']]

  function imprimir() {
    setErrorImpresion(false)
    try {
      imprimirTicket({ id, titulo, datos, detalle, importes })
    } catch {
      setErrorImpresion(true)
    }
  }

  function descargar() {
    guardarTicket(id, [
      'Rocco Café · Ticket de venta', 'ID ' + id, titulo,
      ...[...datos, ...detalle, ...importes].map(([nombre, valor]) => nombre + '    ' + valor),
    ])
  }

  return (
    <details className="group rounded-xl border border-carbon/10 bg-white/80 open:border-azul/40">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl p-3 focus-visible:outline-azul [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-sm font-semibold">{titulo}</span>
          <span className="block text-xs text-carbon/75">{fechaHora(fecha)} · {medio}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2 font-semibold tabular-nums">
          {fmt(total)}
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 text-azul-oscuro group-open:rotate-180 motion-safe:transition-transform">
            <path d="m5 8 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
      </summary>
      <div className="mx-3 divide-y divide-dashed divide-carbon/20 border-t border-dashed border-carbon/20 text-sm tabular-nums">
        {[datos, detalle, importes].map((grupo, indice) => (
          <dl key={indice} className="space-y-2 py-3">
            {grupo.map(([nombre, valor]) => (
              <div key={nombre} className={`flex flex-wrap justify-between gap-x-2 ${nombre === 'Total cobrado' ? 'font-semibold' : ''}`}>
                <dt className="break-words">{nombre}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        ))}
        <div className="flex flex-wrap items-center gap-3 py-3">
          <button type="button" className="min-h-11 rounded-xl bg-azul-oscuro px-4 font-semibold text-white" onClick={imprimir}>Imprimir ticket</button>
          <button type="button" className="min-h-11 px-1 font-medium text-azul-oscuro" onClick={descargar}>Guardar ticket (.txt)</button>
          {errorImpresion && <p role="alert" className="w-full text-sm">No se pudo abrir la impresión. Volvé a intentar o guardá el ticket.</p>}
        </div>
      </div>
    </details>
  )
}
