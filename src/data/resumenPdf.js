import { jsPDF } from 'jspdf'
import { fmt } from '../hooks/useMesas.js'
import regular from '../assets/fuentes-reporte/LiberationSans-Regular.ttf?url'
import negrita from '../assets/fuentes-reporte/LiberationSans-Bold.ttf?url'

const margen = 18
const derecha = 192
const azul = '#19366f'
const texto = '#222b37'
const secundario = '#4b596d'

async function registrarFuente(pdf, url, archivo, peso) {
  const respuesta = await fetch(url)
  if (!respuesta.ok) throw new Error('No se pudo cargar la fuente del reporte')
  const bytes = new Uint8Array(await respuesta.arrayBuffer())
  const binario = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')
  pdf.addFileToVFS(archivo, btoa(binario))
  pdf.addFont(archivo, 'Liberation', peso)
}

export async function crearResumenPdf(resumen, periodo) {
  const pdf = new jsPDF({ format: 'a4', compress: true, putOnlyUsedFonts: true })
  await Promise.all([
    registrarFuente(pdf, regular, 'LiberationSans-Regular.ttf', 'normal'),
    registrarFuente(pdf, negrita, 'LiberationSans-Bold.ttf', 'bold'),
  ])
  const { desde, hasta, productos, cobros, unidades, cobrosSinDetalle } = resumen
  const fecha = (dia) => dia.split('-').reverse().join('/')
  const rango = desde === hasta ? fecha(desde) : fecha(desde) + ' al ' + fecha(hasta)
  const maximo = productos[0]?.cantidad ?? 1
  const ancho = derecha - margen
  let cursor

  pdf.setProperties({
    title: 'Rocco Café | Resumen de ventas | ' + rango,
    subject: 'Productos vendidos y total cobrado',
  })

  function encabezado(primeraPagina) {
    pdf.setFillColor(azul)
    pdf.rect(0, 0, 210, 42, 'F')
    pdf.setTextColor('#ffffff')
    pdf.setFont('Liberation', 'bold').setFontSize(11)
    pdf.text('ROCCO CAFÉ', margen, 13)
    pdf.setFont('Liberation', 'bold').setFontSize(27)
    pdf.text('Resumen de ventas', margen, 26)
    pdf.setFont('Liberation', 'normal').setFontSize(10)
    pdf.text(rango, margen, 34)
    cursor = 53

    if (primeraPagina) {
      pdf.setFillColor('#ebf0fa')
      pdf.roundedRect(margen, cursor, ancho, 24, 3, 3, 'F')
      const importes = [
        ['Ventas brutas', resumen.bruto],
        ['Descuentos', resumen.descuentos],
        ['Total cobrado', resumen.total],
      ]
      for (const [indice, [etiqueta, importe]] of importes.entries()) {
        const x = margen + 6 + indice * 58
        pdf.setTextColor(secundario).setFont('Liberation', 'normal').setFontSize(9)
        pdf.text(etiqueta, x, cursor + 8)
        pdf.setTextColor(azul).setFont('Liberation', 'bold').setFontSize(15)
        pdf.text(fmt(importe), x, cursor + 17)
      }

      cursor += 34
      pdf.setTextColor(texto).setFont('Liberation', 'normal').setFontSize(10)
      pdf.text(cobros.length + (cobros.length === 1 ? ' cobro' : ' cobros') + '   |   ' +
        unidades + (unidades === 1 ? ' unidad registrada' : ' unidades registradas'), margen, cursor)
      if (cobrosSinDetalle) {
        cursor += 6
        pdf.setTextColor(secundario).setFontSize(9)
        pdf.text('Cobros incluidos en el total sin detalle de productos: ' + cobrosSinDetalle, margen, cursor)
      }
      cursor += 13
    }

    pdf.setTextColor(azul).setFont('Liberation', 'bold').setFontSize(18)
    pdf.text('Productos vendidos', margen, cursor)
    cursor += 6
    pdf.setTextColor(secundario).setFont('Liberation', 'normal').setFontSize(9)
    pdf.text('Barras por unidades vendidas. Importes antes de descuentos.', margen, cursor)
    cursor += 9
  }

  encabezado(true)
  if (!productos.length) {
    pdf.setTextColor(texto).setFontSize(10)
    pdf.text(cobros.length ? 'Sin detalle de productos en este período.' : 'Sin ventas en este período.', margen, cursor)
  }
  for (const producto of productos) {
    pdf.setFont('Liberation', 'bold').setFontSize(10)
    const lineas = pdf.splitTextToSize(producto.nombre, 108)
    const altoFila = 10 + lineas.length * 4.4
    if (cursor + altoFila > 277) {
      pdf.addPage()
      encabezado(false)
      pdf.setFont('Liberation', 'bold').setFontSize(10)
    }

    pdf.setTextColor(texto)
    pdf.text(lineas, margen, cursor)
    pdf.text(producto.cantidad + ' u.', 150, cursor, { align: 'right' })
    pdf.setTextColor(secundario).setFont('Liberation', 'normal')
    pdf.text(fmt(producto.importe), derecha, cursor, { align: 'right' })
    const barraY = cursor + lineas.length * 4.4
    pdf.setFillColor('#e4ebf6')
    pdf.rect(margen, barraY, ancho, 2.5, 'F')
    pdf.setFillColor('#3d66c4')
    pdf.rect(margen, barraY, ancho * producto.cantidad / maximo, 2.5, 'F')
    cursor += altoFila
  }

  const paginas = pdf.getNumberOfPages()
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    pdf.setPage(pagina)
    pdf.setDrawColor('#dde3ec').line(margen, 284, derecha, 284)
    pdf.setTextColor(secundario).setFont('Liberation', 'normal').setFontSize(8)
    pdf.text('Rocco Café | Reporte interno', margen, 289)
    pdf.text(pagina + ' / ' + paginas, derecha, 289, { align: 'right' })
  }

  const fechas = desde === hasta ? desde : desde + '_a_' + hasta
  const tipo = { Día: 'dia', Semana: 'semana', Mes: 'mes' }[periodo]
  return { pdf, nombre: 'rocco-ventas-' + tipo + '-' + fechas + '.pdf' }
}
