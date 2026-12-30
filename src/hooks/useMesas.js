import { useEffect, useState } from 'react'
import { CANTIDAD_MESAS } from '../data/menu.js'

// Clave donde se guarda todo en el navegador (demo). En producción esto va a una base de datos.
const CLAVE = 'rocco-salon-v1'

const estadoInicial = () => ({
  mesas: Array.from({ length: CANTIDAD_MESAS }, (_, i) => ({
    id: i + 1,
    estado: 'libre', // 'libre' | 'ocupada'
    items: [],       // [{ nombre, precio, cant }]
  })),
  ventas: [],        // [{ id, mesa, total, medio, fecha }]
})

export const fmt = (n) => '$ ' + n.toLocaleString('es-AR')

export const totalMesa = (mesa) =>
  mesa.items.reduce((acc, i) => acc + i.precio * i.cant, 0)

export function useMesas() {
  const [datos, setDatos] = useState(() => {
    const guardado = localStorage.getItem(CLAVE)
    return guardado ? JSON.parse(guardado) : estadoInicial()
  })

  // Cada vez que cambian los datos, los guardamos en el navegador.
  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(datos))
  }, [datos])

  // Cambia una mesa por id sin tocar las demás.
  const cambiarMesa = (id, cambio) =>
    setDatos((prev) => ({
      ...prev,
      mesas: prev.mesas.map((m) => (m.id === id ? { ...m, ...cambio(m) } : m)),
    }))

  const abrir = (id) => cambiarMesa(id, () => ({ estado: 'ocupada' }))

  const agregar = (id, producto) =>
    cambiarMesa(id, (m) => {
      const existe = m.items.find((i) => i.nombre === producto.nombre)
      const items = existe
        ? m.items.map((i) => (i.nombre === producto.nombre ? { ...i, cant: i.cant + 1 } : i))
        : [...m.items, { nombre: producto.nombre, precio: producto.precio, cant: 1 }]
      return { items }
    })

  const quitar = (id, nombre) =>
    cambiarMesa(id, (m) => ({
      items: m.items
        .map((i) => (i.nombre === nombre ? { ...i, cant: i.cant - 1 } : i))
        .filter((i) => i.cant > 0),
    }))

  const liberar = (id) => cambiarMesa(id, () => ({ estado: 'libre', items: [] }))

  const cobrar = (id, medio) =>
    setDatos((prev) => {
      const mesa = prev.mesas.find((m) => m.id === id)
      if (!mesa || mesa.items.length === 0) return prev
      const venta = {
        id: Date.now(),
        mesa: id,
        total: totalMesa(mesa),
        medio,
        fecha: new Date().toISOString(),
      }
      return {
        ventas: [venta, ...prev.ventas],
        mesas: prev.mesas.map((m) => (m.id === id ? { ...m, estado: 'libre', items: [] } : m)),
      }
    })

  return { mesas: datos.mesas, ventas: datos.ventas, abrir, agregar, quitar, liberar, cobrar }
}
