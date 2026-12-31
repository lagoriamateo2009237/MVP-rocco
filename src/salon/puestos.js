// ID de la comanda y ubicación en la maqueta (x, z). Las mesas conservan sus IDs.
export const PUESTOS = [
  { id: 1, nombre: 'Mesa 01', corto: '01', x: 1.05, z: 0.65 },
  { id: 2, nombre: 'Mesa 02', corto: '02', x: 3.95, z: 1.28 },
  { id: 3, nombre: 'Ventana 1', corto: 'V1', x: 0.7, z: -2.22, barra: true },
  { id: 4, nombre: 'Ventana 2', corto: 'V2', x: 2.08, z: -2.22, barra: true },
  { id: 5, nombre: 'Ventana 3', corto: 'V3', x: 3.46, z: -2.22, barra: true },
  { id: 6, nombre: 'Ventana 4', corto: 'V4', x: 4.84, z: -2.22, barra: true },
  { id: 7, nombre: 'Entrada 1', corto: 'E1', x: -4.65, z: 0.1, barra: true },
  { id: 8, nombre: 'Entrada 2', corto: 'E2', x: -4.65, z: 1.72, barra: true },
]

export function nombrePuesto(id) {
  return PUESTOS.find((puesto) => puesto.id === id)?.nombre ?? 'Mesa ' + String(id).padStart(2, '0')
}
