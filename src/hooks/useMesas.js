import { useEffect, useState } from 'react'
import { nombrePuesto } from '../salon/puestos.js'
import { calcularCobro } from '../data/ventas.js'
import { CANTIDAD_MESAS } from '../data/menu.js'

// Clave donde se guarda todo en el navegador (demo). En producción esto va a una base de datos.
const CLAVE = 'rocco-salon-v1'

const estadoInicial = () => ({
  mesas: Array.from({ length: CANTIDAD_MESAS }, (_, i) => ({
    id: i + 1,
    estado: 'libre', // 'libre' | 'ocupada'
    items: [],       // [{ nombre, precio, cant }]
  })),
  paraLlevar: [],
  siguienteNumero: 1,
  ventas: [],        // [{ id, mesa, total, medio, fecha, items }]
})

export const fmt = (n) => '$ ' + n.toLocaleString('es-AR')

export const totalMesa = (mesa) =>
  mesa.items.reduce((acc, i) => acc + i.precio * i.cant, 0)

// Los pedidos de mostrador tienen su propia lista y se retiran al cerrar.
function listaDePedido(id) {
  return typeof id === 'number' ? 'mesas' : 'paraLlevar'
}

function cerrarPedido(datos, id) {
  if (listaDePedido(id) === 'paraLlevar') {
    return { ...datos, paraLlevar: datos.paraLlevar.filter((pedido) => pedido.id !== id) }
  }
  return {
    ...datos,
    mesas: datos.mesas.map((mesa) => mesa.id === id
      ? { ...mesa, estado: 'libre', apertura: null, items: [] }
      : mesa),
  }
}

export function useMesas() {
  const [datos, setDatos] = useState(() => {
    const guardado = localStorage.getItem(CLAVE)
    return { ...estadoInicial(), ...JSON.parse(guardado) }
  })

  // Cada vez que cambian los datos, los guardamos en el navegador.
  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(datos))
  }, [datos])

  function nuevoParaLlevar() {
    const apertura = new Date().toISOString()
    const id = 'llevar-' + datos.siguienteNumero
    setDatos((prev) => {
      if (prev.siguienteNumero !== datos.siguienteNumero) return prev
      const pedido = { id, numero: prev.siguienteNumero, apertura, items: [], estado: 'ocupada' }
      return {
        ...prev,
        siguienteNumero: prev.siguienteNumero + 1,
        paraLlevar: [...prev.paraLlevar, pedido],
      }
    })
    return id
  }

  function cambiarPedido(id, cambio) {
    const lista = listaDePedido(id)
    setDatos((prev) => ({
      ...prev,
      [lista]: prev[lista].map((pedido) => pedido.id === id
        ? { ...pedido, ...cambio(pedido) }
        : pedido),
    }))
  }

  const abrir = (id) => {
    const apertura = new Date().toISOString()
    cambiarPedido(id, () => ({ estado: 'ocupada', apertura }))
  }

  const agregar = (id, producto) =>
    cambiarPedido(id, (m) => {
      const existe = m.items.find((i) => i.nombre === producto.nombre)
      const items = existe
        ? m.items.map((i) => (i.nombre === producto.nombre ? { ...i, cant: i.cant + 1 } : i))
        : [...m.items, { nombre: producto.nombre, precio: producto.precio, cant: 1 }]
      return { items }
    })

  const quitar = (id, nombre) =>
    cambiarPedido(id, (m) => ({
      items: m.items
        .map((i) => (i.nombre === nombre ? { ...i, cant: i.cant - 1 } : i))
        .filter((i) => i.cant > 0),
    }))

  const liberar = (id) => setDatos((prev) => cerrarPedido(prev, id))

  const cobrar = (id, medio, tipo, entrada) => {
    const fecha = new Date()
    const idVenta = crypto.randomUUID?.() ?? `${fecha.getTime()}-${id}`

    setDatos((prev) => {
      const mesa = prev[listaDePedido(id)].find((m) => m.id === id)
      if (!mesa || mesa.items.length === 0) return prev
      const importes = calcularCobro(totalMesa(mesa), tipo, entrada)
      if (!importes) return prev
      const venta = {
        id: idVenta,
        mesa: mesa.numero ? null : id,
        numeroParaLlevar: mesa.numero ?? null,
        ubicacion: mesa.numero ? null : nombrePuesto(id),
        apertura: mesa.apertura ?? null,
        ...importes,
        medio,
        fecha: fecha.toISOString(),
        // El comprobante conserva los precios y las cantidades al momento del cobro.
        items: mesa.items.map((item) => ({ ...item })),
      }
      return {
        ...cerrarPedido(prev, id),
        ventas: [venta, ...prev.ventas],
      }
    })
  }

  return { ...datos, nuevoParaLlevar, abrir, agregar, quitar, liberar, cobrar }
}
