const ZONA_HORARIA = 'America/Argentina/Rio_Gallegos'

const formatoDia = new Intl.DateTimeFormat('es-AR', {
  timeZone: ZONA_HORARIA,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export const formatoFecha = new Intl.DateTimeFormat('es-AR', {
  timeZone: ZONA_HORARIA,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

export const formatoHora = new Intl.DateTimeFormat('es-AR', {
  timeZone: ZONA_HORARIA,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function resumirVentas(ventas, ahora = new Date(), periodo = 'Día', fecha = fechaLocal(ahora)) {
  const [desde, hasta] = rangoPeriodo(fecha, periodo)
  const cobros = ventas.filter((venta) => {
    const dia = fechaLocal(venta.fecha)
    return dia >= desde && dia <= hasta
  })
  const productosPorNombre = new Map()
  let neto = 0
  let descuentos = 0
  let unidades = 0
  let cobrosSinDetalle = 0

  for (const cobro of cobros) {
    neto += Math.round(cobro.total * 100)
    descuentos += Math.round((cobro.descuento ?? 0) * 100)

    // Las ventas de la versión anterior solo guardaban el total.
    if (!cobro.items) {
      cobrosSinDetalle += 1
      continue
    }

    for (const item of cobro.items) {
      const producto = productosPorNombre.get(item.nombre) ?? {
        nombre: item.nombre,
        cantidad: 0,
        importe: 0,
      }
      producto.cantidad += item.cant
      producto.importe += item.cant * item.precio
      unidades += item.cant
      productosPorNombre.set(item.nombre, producto)
    }
  }

  const productos = [...productosPorNombre.values()].sort(
    (a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre, 'es-AR'),
  )

  return {
    cobros, productos, unidades, cobrosSinDetalle, desde, hasta,
    total: neto / 100, descuentos: descuentos / 100, bruto: (neto + descuentos) / 100,
  }
}

// Operamos en centavos para redondear el descuento una sola vez.
export function calcularCobro(subtotal, tipo, entrada) {
  const bruto = Math.round(subtotal * 100)
  if (tipo === 'ninguno') return { subtotal, tipo, valor: 0, descuento: 0, total: subtotal }
  if (!['fijo', 'porcentaje'].includes(tipo) || !/^\d+([.,]\d{1,2})?$/.test(entrada)) return null

  const valor = Number(entrada.replace(',', '.'))
  const limite = tipo === 'fijo' ? subtotal : 100
  if (valor <= 0 || valor > limite) return null
  const unidades = Math.round(valor * 100)
  const rebaja = tipo === 'fijo' ? unidades : Math.round(bruto * unidades / 10000)
  return { subtotal, tipo, valor, descuento: rebaja / 100, total: (bruto - rebaja) / 100 }
}

const calendario = new Intl.DateTimeFormat('sv-SE', { timeZone: ZONA_HORARIA })
export const fechaLocal = (fecha) => calendario.format(new Date(fecha))
export const fechaHora = (fecha) => fecha
  ? formatoDia.format(new Date(fecha)) + ' · ' + formatoHora.format(new Date(fecha))
  : 'Sin registro'

// Las fechas de calendario se comparan como AAAA-MM-DD, sin horas.
export function rangoPeriodo(fecha, periodo) {
  const inicio = new Date(fecha + 'T00:00:00Z')
  if (periodo === 'Semana') inicio.setUTCDate(inicio.getUTCDate() - (inicio.getUTCDay() + 6) % 7)
  if (periodo === 'Mes') inicio.setUTCDate(1)
  const fin = new Date(inicio)
  if (periodo === 'Semana') fin.setUTCDate(fin.getUTCDate() + 6)
  if (periodo === 'Mes') fin.setUTCMonth(fin.getUTCMonth() + 1, 0)
  return [inicio.toISOString().slice(0, 10), fin.toISOString().slice(0, 10)]
}
