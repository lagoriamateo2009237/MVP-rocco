import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import logo from '../assets/logo-rocco-sticker.webp'
import { contornos, transformacion, vista } from '../assets/contornosRocco.js'

const duracion = 5.6
const suavizar = (avance) => 0.5 - 0.5 * Math.cos(Math.PI * avance)
const preferenciaMovimiento = '(prefers-reduced-motion: reduce)'

function Trazo({ d, tiempo, demora, completo }) {
  const avance = useTransform(tiempo, [demora, demora + 2.65], [0, 1], { ease: suavizar })

  return <motion.path d={d} style={{ pathLength: completo ? 1 : avance }} />
}

export default function EntradaRocco({ onTerminar }) {
  const [reducirMovimiento, setReducirMovimiento] = useState(
    () => window.matchMedia(preferenciaMovimiento).matches,
  )
  const [listaParaEmpezar, setListaParaEmpezar] = useState(false)
  const [imagenLista, setImagenLista] = useState(false)
  const imagen = useRef(null)
  const tiempo = useMotionValue(0)
  const opacidadImagen = useTransform(tiempo, [3.1, 3.8], [0, 1], { ease: suavizar })
  const opacidadTrazos = useTransform(() => 1 - opacidadImagen.get())
  const opacidadLogo = useTransform(tiempo, [5, duracion], [1, 0], { ease: suavizar })

  useEffect(() => {
    const consulta = window.matchMedia(preferenciaMovimiento)
    const actualizar = () => setReducirMovimiento(consulta.matches)
    consulta.addEventListener('change', actualizar)
    return () => consulta.removeEventListener('change', actualizar)
  }, [])

  useEffect(() => {
    let activo = true
    const esperaMaxima = window.setTimeout(() => setListaParaEmpezar(true), 550)

    imagen.current.decode().then(() => {
      if (activo) setImagenLista(true)
    }).catch(() => {
      // Los contornos también permiten reconocer el logo si falla la imagen.
    }).finally(() => {
      window.clearTimeout(esperaMaxima)
      if (activo) setListaParaEmpezar(true)
    })

    return () => {
      activo = false
      window.clearTimeout(esperaMaxima)
    }
  }, [])

  useEffect(() => {
    if (!listaParaEmpezar) return

    if (reducirMovimiento) {
      const espera = window.setTimeout(onTerminar, 220)
      return () => window.clearTimeout(espera)
    }

    tiempo.set(0)
    const reproduccion = animate(tiempo, duracion, {
      duration: duracion,
      ease: 'linear',
      onComplete: onTerminar,
    })

    function sincronizarVisibilidad() {
      if (document.hidden) reproduccion.pause()
      else reproduccion.play()
    }

    sincronizarVisibilidad()
    document.addEventListener('visibilitychange', sincronizarVisibilidad)

    return () => {
      document.removeEventListener('visibilitychange', sincronizarVisibilidad)
      reproduccion.stop()
    }
  }, [listaParaEmpezar, reducirMovimiento, onTerminar, tiempo])

  return (
    <section
      aria-label="Bienvenida a Rocco Café"
      className="fixed inset-0 z-50 grid h-dvh place-items-center bg-[#182b35]"
    >
    <motion.div
      role="img"
      aria-label="Rocco Café de Especialidad"
      style={{ opacity: reducirMovimiento ? 1 : opacidadLogo }}
      className="relative aspect-square w-[min(84vw,29rem,66dvh)]"
    >
      <motion.svg
        viewBox={vista}
        aria-hidden="true"
        style={{ opacity: imagenLista ? (reducirMovimiento ? 0 : opacidadTrazos) : 1 }}
        className="absolute inset-0 size-full"
      >
        <g transform={transformacion} fill="none" stroke="#f5edde" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          {contornos.map((d, indice) => (
            <Trazo key={indice} d={d} tiempo={tiempo} demora={(indice % 5) * 0.09} completo={reducirMovimiento} />
          ))}
        </g>
      </motion.svg>
      <motion.img
        ref={imagen}
        src={logo}
        alt=""
        aria-hidden="true"
        style={{ opacity: imagenLista ? (reducirMovimiento ? 1 : opacidadImagen) : 0 }}
        className="absolute inset-0 size-full"
      />
    </motion.div>
    </section>
  )
}
