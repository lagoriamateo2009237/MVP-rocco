import * as T from 'three'
import { PUESTOS } from './puestos.js'

const color = {
  azul: '#294e86', canto: '#16345a', muro: '#e9e5d8', metal: '#222d32',
  piso: '#c4a47a', crema: '#f2e8cd', vidrio: '#8ab5cc', cafe: '#995331',
}

function textura(ancho, alto, dibujar) {
  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  dibujar(canvas.getContext('2d'), ancho, alto)
  const mapa = new T.CanvasTexture(canvas)
  mapa.colorSpace = T.SRGBColorSpace
  mapa.anisotropy = 4
  return mapa
}

function madera() {
  return textura(1024, 640, (ctx, ancho, alto) => {
    const tonos = ['#c6a97f', '#d2b58e', '#bda17d', '#dbbf97', '#c9ae88']
    for (let fila = 0; fila < 20; fila += 1) {
      for (let tabla = -1; tabla < 4; tabla += 1) {
        const x = tabla * 320 + (fila % 3) * 105
        const y = fila * 32
        ctx.fillStyle = tonos[(fila * 7 + (tabla + 1) * 3 + Math.floor(fila / 3)) % tonos.length]
        ctx.fillRect(x, y, 320, 32)
        ctx.fillStyle = '#77634d50'
        ctx.fillRect(x, y, 320, 1.3)
        ctx.fillRect(x, y, 1.8, 32)
        ctx.fillStyle = '#7651301d'
        for (let i = 0; i < 7; i += 1) {
          ctx.fillRect(x + (i * 43 + fila * 13) % 240, y + 4 + i * 3.8, 22 + (i * 59) % 74, 1)
        }
      }
    }
    ctx.strokeStyle = '#50423590'
    ctx.strokeRect(0, 0, ancho, alto)
  })
}

export function crearMaqueta(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.17

  const scene = new T.Scene()
  const sala = new T.Group()
  scene.add(sala)
  const camera = new T.OrthographicCamera(-8, 8, 5, -5, 0.1, 65)
  camera.position.set(10, 15.5, 17)
  camera.lookAt(0, 0.45, 0)
  camera.updateMatrixWorld()
  scene.add(new T.HemisphereLight('#e3efff', '#b5a286', 2))
  const sol = new T.DirectionalLight('#fff2d4', 2.4)
  sol.position.set(1, 9, 5)
  sol.castShadow = true
  sol.shadow.mapSize.set(1024, 1024)
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 0.5, far: 21 })
  sol.shadow.normalBias = 0.025
  scene.add(sol)

  const materiales = new Map()
  const geometria = {
    caja: new T.BoxGeometry(1, 1, 1),
    disco: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    esfera: new T.SphereGeometry(0.5, 12, 8),
  }

  function material(tinte) {
    if (!materiales.has(tinte)) materiales.set(tinte, new T.MeshStandardMaterial({ color: tinte }))
    return materiales.get(tinte)
  }

  function pieza(forma, padre, x, y, z, w, h, d, tinte, sombra = true) {
    const mesh = new T.Mesh(geometria[forma], typeof tinte === 'string' ? material(tinte) : tinte)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    mesh.castShadow = sombra
    mesh.receiveShadow = true
    padre.add(mesh)
    return mesh
  }

  const caja = (...args) => pieza('caja', ...args)
  const disco = (...args) => pieza('disco', ...args)
  const esfera = (...args) => pieza('esfera', ...args)

  function grupo(padre, x, y, z, giro = 0) {
    const g = new T.Group()
    g.position.set(x, y, z)
    g.rotation.y = giro
    padre.add(g)
    return g
  }

  function cartel(padre, x, y, z, w, h, texto, fondo = '#1b375c', giro = 0) {
    const mapa = textura(384, 128, (ctx, ancho, alto) => {
      ctx.fillStyle = fondo
      ctx.fillRect(0, 0, ancho, alto)
      ctx.strokeStyle = '#f3e6cc9e'
      ctx.lineWidth = 3
      ctx.strokeRect(8, 8, ancho - 16, alto - 16)
      ctx.fillStyle = '#fff2d5'
      ctx.font = 'bold 43px Georgia'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(texto, ancho / 2, alto / 2 + 1, ancho - 30)
    })
    const placa = new T.MeshBasicMaterial({ map: mapa })
    const g = grupo(padre, x, y, z, giro)
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), placa)
    g.add(mesh)
  }

  function silla(padre, x, z, giro, alta = false) {
    const g = grupo(padre, x, 0, z, giro)
    const alto = alta ? 0.69 : 0.45
    caja(g, 0, alto, 0, 0.43, 0.07, 0.43, color.metal)
    for (const dx of [-0.17, 0.17]) {
      for (const dz of [-0.17, 0.17]) {
        caja(g, dx, alto / 2, dz, 0.035, alto, 0.035, color.metal).rotation.x = dz * 0.27
      }
      caja(g, dx, alto + 0.19, -0.19, 0.035, 0.42, 0.038, color.metal)
    }
    caja(g, 0, alto + 0.31, -0.19, 0.37, 0.08, 0.04, color.metal)
    if (alta) caja(g, 0, 0.24, 0.18, 0.39, 0.03, 0.035, color.metal)
  }

  function taza(padre, x, y, z, tinte = color.crema) {
    disco(padre, x, y, z, 0.15, 0.12, 0.15, tinte)
    disco(padre, x, y + 0.061, z, 0.108, 0.008, 0.108, '#6b402d')
    esfera(padre, x + 0.078, y, z, 0.07, 0.066, 0.034, tinte)
  }

  const piso = new T.MeshStandardMaterial({ map: madera(), roughness: 0.85 })
  caja(sala, 0, -0.29, 0, 11.7, 0.55, 6.85, '#253548')
  caja(sala, 0, -0.075, 0, 11.53, 0.15, 6.67, piso, false)
  caja(sala, 0, -0.015, 3.34, 11.55, 0.06, 0.12, color.canto)
  caja(sala, 5.76, -0.015, 0, 0.12, 0.06, 6.73, color.canto)

  // Muros cortados, paso hacia la puerta y la vidriera hacia la calle.
  caja(sala, -5.72, 1.02, -0.92, 0.17, 2.04, 4.75, color.muro, false)
  caja(sala, -5.72, 1.02, 3.08, 0.17, 2.04, 0.55, color.muro, false)
  caja(sala, -5.72, 1.92, 2.15, 0.17, 0.24, 1.38, color.muro, false)
  caja(sala, -2.77, 1.02, -3.29, 5.84, 2.04, 0.16, color.muro, false)
  caja(sala, 5.61, 1.02, -3.29, 0.29, 2.04, 0.16, color.muro, false)
  caja(sala, 2.87, 0.19, -3.29, 5.45, 0.38, 0.16, color.muro, false)
  const vidrio = new T.MeshStandardMaterial({
    color: color.vidrio, transparent: true, opacity: 0.24, roughness: 0.26, depthWrite: false,
  })
  caja(sala, 2.85, 1.13, -3.28, 5.36, 1.49, 0.032, vidrio, false)
  for (const x of [0.2, 1.51, 2.85, 4.18, 5.5]) {
    caja(sala, x, 1.14, -3.25, 0.055, 1.55, 0.10, color.metal, false)
  }
  for (const y of [0.39, 1.51, 1.91]) {
    caja(sala, 2.85, y, -3.25, 5.39, 0.065, 0.09, color.metal, false)
  }
  caja(sala, 2.82, 0.94, -2.94, 5.28, 0.1, 0.48, color.azul)
  caja(sala, -5.38, 0.95, 0.31, 0.48, 0.09, 3.15, color.azul)
  caja(sala, -5.46, 0.014, 2.24, 0.50, 0.028, 0.94, '#556373')
  cartel(sala, -5.615, 1.67, 2.28, 0.7, 0.21, 'SALIDA', '#345646', Math.PI / 2)

  // Mostrador azul, vitrina de pastelería y estación de espresso.
  caja(sala, -2.55, 0.49, -0.78, 3.5, 0.98, 0.83, color.azul)
  caja(sala, -2.55, 1, -0.78, 3.58, 0.095, 0.94, color.canto)
  caja(sala, -4.15, 0.49, -1.87, 0.72, 0.98, 1.72, color.azul)
  caja(sala, -4.15, 1, -1.87, 0.83, 0.095, 1.82, color.canto)
  cartel(sala, -2.69, 0.57, -0.355, 1.38, 0.46, 'ROCCO')
  caja(sala, -3.36, 1.22, -0.78, 0.94, 0.35, 0.52, '#c5c7c3')
  caja(sala, -3.36, 1.23, -1.052, 0.78, 0.18, 0.035, '#2b333c')
  for (const x of [-3.65, -3.36, -3.07]) taza(sala, x, 1.46, -0.79)
  caja(sala, -4.1, 1.22, -2.45, 0.28, 0.37, 0.33, color.metal)
  disco(sala, -4.1, 1.48, -2.45, 0.26, 0.22, 0.26, '#9a7a65')
  const vitrina = grupo(sala, -0.62, 0, -0.76)
  caja(vitrina, 0, 0.52, 0, 0.78, 1.04, 0.84, color.azul)
  for (const y of [1.03, 1.29, 1.56]) {
    caja(vitrina, 0, y, 0, 0.8, 0.034, 0.84, y === 1.56 ? vidrio : '#c3c6b9', false)
    if (y < 1.5) {
      for (const x of [-0.22, 0, 0.22]) {
        esfera(vitrina, x, y + 0.061, -0.08, 0.18, 0.085, 0.22, y < 1.1 ? '#aa5e39' : '#d99a52')
      }
    }
  }
  for (const x of [-0.38, 0.38]) {
    caja(vitrina, x, 1.3, 0, 0.024, 0.57, 0.82, vidrio, false)
    for (const z of [-0.4, 0.4]) caja(vitrina, x, 1.3, z, 0.027, 0.56, 0.027, '#6e95a1')
  }
  caja(vitrina, 0, 1.3, 0.42, 0.79, 0.52, 0.025, vidrio, false)
  caja(sala, -1.55, 1.105, -0.58, 0.23, 0.14, 0.28, color.metal).rotation.x = 0.31
  for (const x of [-2.2, -2, -1.8]) taza(sala, x, 1.1, -0.57)

  for (const y of [1.13, 1.67]) {
    caja(sala, -1.7, y, -3.08, 2.46, 0.055, 0.36, '#334355')
    for (let i = 0; i < 7; i += 1) {
      caja(sala, -2.72 + i * 0.32, y + 0.12, -3.07, 0.19, 0.19 + (i % 2) * 0.06, 0.16,
        ['#9b6b42', '#d2bd92', '#8ca9c7', '#e3d9b8'][i % 4])
    }
  }
  for (const z of [-2.3, -1.55]) cartel(sala, -5.62, 1.5, z, 0.48, 0.32, 'CAFÉ', '#816f53', Math.PI / 2)
  for (const x of [-4.7, -4.2]) {
    disco(sala, x, 0.16, -3.0, 0.3, 0.32, 0.3, '#88644d')
    for (let i = 0; i < 5; i += 1) {
      const hoja = esfera(sala, x + Math.sin(i * 1.8) * 0.12, 0.40 + i * .035, -3 + Math.cos(i * 1.8) * .10,
        0.12, 0.36, 0.075, '#536c4c')
      hoja.rotation.z = Math.sin(i * 2) * 0.55
    }
  }

  function persona(padre, x, z, giro, ropa, piel, pelo, asiento = 0) {
    const g = grupo(padre, x, 0, z, giro)
    const cadera = asiento || 0.68
    const cuerpo = grupo(g, 0, cadera + 0.25, 0)
    disco(cuerpo, 0, 0, 0, 0.44, 0.45, 0.27, ropa)
    const cabeza = grupo(cuerpo, 0, 0.4, 0)
    esfera(cabeza, 0, 0, 0, 0.32, 0.37, 0.31, piel)
    esfera(cabeza, 0, 0.086, -0.044, 0.336, 0.24, 0.327, pelo)
    esfera(cabeza, 0, -0.025, 0.155, 0.065, 0.065, 0.07, piel)
    for (const dx of [-0.065, 0.065]) {
      esfera(cabeza, dx, 0.018, 0.137, 0.031, 0.037, 0.023, color.metal)
    }
    const brazos = [-1, 1].map((lado) => {
      const brazo = grupo(cuerpo, lado * 0.197, 0.142, 0)
      brazo.rotation.z = lado * 0.18
      disco(brazo, 0, -0.14, 0, 0.115, 0.28, 0.115, ropa)
      esfera(brazo, 0, -0.296, 0.024, 0.087, 0.12, 0.09, piel)
      const dx = lado * 0.105
      const pierna = disco(g, dx, asiento ? cadera - .07 : .35, asiento ? .13 : 0,
        0.14, asiento ? 0.41 : 0.66, 0.14, '#2a3749')
      if (asiento) pierna.rotation.x = -1.42
      if (asiento) disco(g, dx, cadera * .48, .31, 0.12, cadera * .71, 0.12, '#2a3749')
      esfera(g, dx, 0.087, asiento ? 0.36 : 0.065, 0.155, 0.122, 0.23, color.metal)
      return brazo
    })
    return { g, cuerpo, cabeza, brazos }
  }

  const equipo = [
    persona(sala, -3.48, -1.58, 0.46, '#25303a', '#b98a6c', '#393029'),
    persona(sala, -1.53, -1.73, -0.36, '#263742', '#d7a582', '#49372c'),
  ]
  esfera(equipo[1].cabeza, 0, .08, -.18, .19, .22, .16, '#49372c')

  const mesas = PUESTOS.map((puesto, indice) => {
    const { x, z, barra } = puesto
    const g = grupo(sala, x, 0, z)
    const aro = new T.Mesh(new T.RingGeometry(barra ? .34 : .65, barra ? .40 : .72, 32),
      new T.MeshBasicMaterial({ color: '#80c7a2', transparent: true, opacity: 0.75, side: T.DoubleSide }))
    aro.rotation.x = -Math.PI / 2
    aro.position.y = 0.022
    g.add(aro)
    const turista = [
      ['#9b6550', '#c58c6a', '#4f3829'], ['#5c7566', '#b07760', '#3a2f2b'],
      ['#c28b53', '#d8a884', '#6b4739'], ['#677d9c', '#bd8668', '#4a3628'],
    ][indice % 4]
    let clientes
    let marca
    if (barra) {
      const gira = puesto.id >= 7 ? -Math.PI / 2 : Math.PI
      silla(g, 0, 0, gira, true)
      clientes = [persona(g, 0, 0, gira, ...turista, .69)]
      marca = new T.Vector3(x, 1.46, z)
    } else {
      disco(g, 0, 0.39, 0, 0.13, 0.77, 0.13, color.metal)
      disco(g, 0, 0.06, 0, 0.60, 0.08, 0.60, color.metal)
      caja(g, 0, 0.79, 0, 1.36, 0.10, 0.98, color.azul)
      silla(g, 0, -.77, 0)
      silla(g, 0, .77, Math.PI)
      silla(g, .92, 0, -Math.PI / 2)
      clientes = [persona(g, 0, -.77, 0, ...turista, .45)]
      if (puesto.id === 2) clientes.push(persona(g, .92, 0, -Math.PI / 2, '#9b6d88', '#b7805d', '#3f302c', .45))
      marca = new T.Vector3(x - .28, 1.02, z + .48)
    }
    const servicio = grupo(g, 0, 0, 0)
    if (barra) {
      if (puesto.id >= 7) taza(servicio, -.72, 1.06, 0)
      else taza(servicio, 0, 1.05, -.64)
    } else {
      taza(servicio, 0.26, .91, .02)
      disco(servicio, -.23, .849, -.22, .24, .025, .24, color.crema)
      esfera(servicio, -.23, .885, -.22, .16, .075, .12, '#ba8145')
    }
    servicio.visible = false
    for (const cliente of clientes) cliente.g.visible = false
    return { id: puesto.id, clientes, marca, aro, servicio, ocupado: false, desde: 0 }
  })

  function actualizar(puestos, activo) {
    for (const mesa of mesas) {
      const ocupado = puestos.find((puesto) => puesto.id === mesa.id)?.estado === 'ocupada'
      if (ocupado && !mesa.ocupado) mesa.desde = performance.now() / 1000
      mesa.ocupado = ocupado
      mesa.aro.material.color.set(mesa.id === activo ? '#ffcc79' : mesa.ocupado ? '#70baff' : '#80c7a2')
      mesa.servicio.visible = mesa.ocupado
      for (const cliente of mesa.clientes) cliente.g.visible = mesa.ocupado
    }
  }

  function ajustar(ancho, alto) {
    renderer.setSize(ancho, alto, false)
    const limites = new T.Box3()
    for (const x of [-5.85, 5.85]) {
      for (const z of [-3.43, 3.43]) {
        limites.expandByPoint(new T.Vector3(x, -.56, z).applyMatrix4(camera.matrixWorldInverse))
      }
    }
    for (const [x, z] of [[-5.84, -3.4], [-5.84, 3.4], [5.84, -3.4]]) {
      limites.expandByPoint(new T.Vector3(x, 2.05, z).applyMatrix4(camera.matrixWorldInverse))
    }
    const centro = limites.getCenter(new T.Vector3())
    const area = limites.getSize(new T.Vector3())
    const proporcion = ancho / alto
    const altoVisible = Math.max(area.y + .9, (area.x + .9) / proporcion)
    camera.left = centro.x - altoVisible * proporcion / 2
    camera.right = centro.x + altoVisible * proporcion / 2
    camera.top = centro.y + altoVisible / 2
    camera.bottom = centro.y - altoVisible / 2
    camera.updateProjectionMatrix()

    return mesas.map(({ id, marca }) => {
      const punto = marca.clone().project(camera)
      return { id, x: (punto.x + 1) / 2 * 100, y: (1 - punto.y) / 2 * 100 }
    })
  }

  function dibujar(segundos) {
    equipo.forEach(({ cuerpo, cabeza, brazos }, i) => {
      const fase = segundos * (i ? 1.55 : 1.9) + i * 1.5
      cuerpo.rotation.y = Math.sin(fase) * .14
      cabeza.rotation.y = Math.sin(fase * .65) * .31
      brazos[0].rotation.x = -.65 - Math.sin(fase) * .22
      brazos[1].rotation.x = -.94 + Math.cos(fase * 1.35) * .24
    })
    for (const mesa of mesas) {
      if (!mesa.ocupado) continue
      const entrada = segundos ? Math.min(1, Math.max(0, (segundos - mesa.desde) * 3)) : 1
      for (const [indice, cliente] of mesa.clientes.entries()) {
        cliente.g.scale.setScalar(.73 + .27 * (1 - (1 - entrada) ** 2))
        const fase = segundos * 1.3 + mesa.id + indice
        cliente.cabeza.rotation.y = Math.sin(fase) * .22
        cliente.cuerpo.rotation.x = .04 + Math.sin(fase * .7) * .038
        cliente.brazos[1].rotation.x = -1 - Math.sin(fase) * .37
      }
    }
    renderer.render(scene, camera)
  }

  function destruir() {
    const recursos = new Set()
    scene.traverse((objeto) => {
      if (objeto.geometry) recursos.add(objeto.geometry)
      if (objeto.material) {
        recursos.add(objeto.material)
        if (objeto.material.map) recursos.add(objeto.material.map)
      }
    })
    for (const recurso of recursos) recurso.dispose()
    sol.shadow.dispose()
    renderer.dispose()
  }

  return { actualizar, ajustar, dibujar, destruir }
}
