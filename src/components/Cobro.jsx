import { useState } from 'react'
import { MEDIOS_PAGO } from '../data/menu.js'
import { calcularCobro } from '../data/ventas.js'
import { fmt } from '../hooks/useMesas.js'

export default function Cobro({ subtotal, confirmar }) {
  const [tipo, setTipo] = useState('ninguno')
  const [entrada, setEntrada] = useState('')
  const [medio, setMedio] = useState('')
  const importes = calcularCobro(subtotal, tipo, entrada)
  const fijo = tipo === 'fijo'

  return (
    <div className="mt-5 space-y-4 border-t border-carbon/15 pt-4 text-sm">
      <label className="block font-semibold">
        Descuento sobre la cuenta
        <select
          value={tipo}
          onChange={(evento) => {
            setTipo(evento.target.value)
            setEntrada('')
            setMedio('')
          }}
          className="mt-2 block w-full rounded-xl border border-carbon/15 bg-white p-3 text-base font-normal"
        >
          <option value="ninguno">Sin descuento</option>
          <option value="fijo">Monto fijo</option>
          <option value="porcentaje">Porcentaje</option>
        </select>
      </label>
      {tipo !== 'ninguno' && (
        <label className="block">
          {fijo ? 'Monto a descontar ($)' : 'Porcentaje (%)'}
          <input
            inputMode="decimal"
            value={entrada}
            onChange={(evento) => setEntrada(evento.target.value)}
            aria-invalid={Boolean(entrada && !importes)}
            className="mt-1 w-full rounded-xl border border-carbon/15 bg-white p-3 text-base"
          />
        </label>
      )}
      {!importes ? (
        <p role="status">Ingresá un valor mayor que cero y hasta {fijo ? fmt(subtotal) : '100 %'}, con hasta dos decimales.</p>
      ) : (
        <>
          <div aria-live="polite" className="space-y-1 rounded-xl bg-[#e4ebfa] p-4 text-azul-profundo tabular-nums">
            <p className="flex justify-between">Subtotal <span>{fmt(subtotal)}</span></p>
            <p className="flex justify-between">Descuento <span>{importes.descuento > 0 && '− '}{fmt(importes.descuento)}</span></p>
            <p className="flex justify-between border-t border-azul/20 pt-2 font-display text-lg font-semibold">Total <span>{fmt(importes.total)}</span></p>
          </div>
          <fieldset>
            <legend className="font-semibold">Medio de pago</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {MEDIOS_PAGO.map((opcion) => (
                <button
                  key={opcion}
                  aria-pressed={medio === opcion}
                  onClick={() => setMedio(opcion)}
                  className="min-h-11 rounded-xl border border-carbon/15 bg-white text-sm aria-pressed:border-azul aria-pressed:bg-azul-oscuro aria-pressed:text-white"
                >
                  {opcion}
                </button>
              ))}
            </div>
          </fieldset>
          <button
            disabled={!medio}
            onClick={() => confirmar(medio, tipo, entrada)}
            className="w-full rounded-full bg-azul-profundo px-3 py-3 font-semibold text-white disabled:opacity-45"
          >
            Confirmar cobro · {fmt(importes.total)}
          </button>
        </>
      )}
    </div>
  )
}
