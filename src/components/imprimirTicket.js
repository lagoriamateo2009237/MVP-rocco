const estilo = `
  @page { margin: 0; }
  body {
    box-sizing: border-box;
    width: 100%;
    max-width: 72mm;
    margin: 0 auto;
    padding: 4mm 3mm;
    color: #000;
    font: 10pt/1.35 system-ui, sans-serif;
    font-variant-numeric: tabular-nums;
  }
  h1, p { margin: 0; }
  h1 { font-size: 15pt; }
  header, footer { text-align: center; }
  header p, footer { font-size: 9pt; }
  footer { overflow-wrap: anywhere; }
  section { border-top: 1px dashed; margin: 3mm 0; padding-top: 2mm; }
  section p {
    display: flex;
    justify-content: space-between;
    gap: 2mm;
    margin: 0 0 1mm;
    break-inside: avoid;
  }
  section p span:first-child { min-width: 0; overflow-wrap: anywhere; }
  section p span:last-child { text-align: right; flex-shrink: 0; }
  .total { font-size: 12pt; font-weight: bold; }
`

export function imprimirTicket({ id, titulo, datos, detalle, importes }) {
  const marco = document.createElement('iframe')
  marco.title = 'Impresión del ticket'
  marco.setAttribute('aria-hidden', 'true')
  marco.tabIndex = -1
  Object.assign(marco.style, { position: 'fixed', width: '0', height: '0', border: '0' })
  document.body.append(marco)

  try {
    const ventana = marco.contentWindow
    const hoja = ventana.document

    function agregar(padre, etiqueta, contenido) {
      const elemento = hoja.createElement(etiqueta)
      elemento.textContent = contenido ?? ''
      padre.append(elemento)
      return elemento
    }

    hoja.documentElement.lang = 'es-AR'
    hoja.title = 'Rocco Café · ' + titulo
    agregar(hoja.head, 'style', estilo)
    const cabecera = agregar(hoja.body, 'header')
    agregar(cabecera, 'h1', 'Rocco Café')
    agregar(cabecera, 'p', titulo)

    for (const grupo of [datos, detalle, importes]) {
      const seccion = agregar(hoja.body, 'section')
      for (const [nombre, valor] of grupo) {
        const linea = agregar(seccion, 'p')
        if (nombre === 'Total cobrado') linea.className = 'total'
        agregar(linea, 'span', nombre)
        agregar(linea, 'span', valor)
      }
    }

    const pie = agregar(hoja.body, 'footer')
    agregar(pie, 'p', 'Documento no válido como factura')
    agregar(pie, 'p', 'Operación ' + id)

    ventana.addEventListener('afterprint', () => marco.remove(), { once: true })
    ventana.print()
  } catch (error) {
    marco.remove()
    throw error
  }
}
