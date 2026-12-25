import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { HALL } from '../../data/seats.js'
import { PLACEHOLDER, useMovies } from '../../store/movies.js'
import { useRig } from './rig.js'
import { canvasTexture } from './textures.js'

export const SCREEN = { width: 10.6, height: 4.6, y: 3.9, z: HALL.front + 0.25 }
const W = 1240
const H = 538
const SCENE_SECONDS = 5

// Average colour of a picture, used to tint the light the screen throws.
function averageColour(image) {
  const c = document.createElement('canvas')
  c.width = c.height = 1
  const ctx = c.getContext('2d')
  ctx.drawImage(image, 0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace).offsetHSL(0, 0.1, 0.22)
}

function useImages(sources) {
  const [images, setImages] = useState([])
  useEffect(() => {
    let live = true
    Promise.all(sources.map((src) => new Promise((resolve) => {
      const image = new Image()
      image.crossOrigin = 'anonymous'
      image.onload = () => resolve({ image, colour: averageColour(image) })
      // a broken or blocked picture becomes the placeholder
      image.onerror = () => {
        if (image.src !== PLACEHOLDER) image.src = PLACEHOLDER
        else resolve(null)
      }
      image.src = src || PLACEHOLDER
    }))).then((loaded) => live && setImages(loaded.filter(Boolean)))
    return () => { live = false }
  }, [sources])
  return images
}

// A poster shown whole on a blurred wash of itself. The poster carries the title.
function drawPoster(ctx, image, zoom = 1) {
  ctx.filter = 'blur(60px) brightness(0.3)'
  ctx.drawImage(image, -60, -(W * 1.5 - H) / 2, W + 120, (W + 120) * 1.5)
  ctx.filter = 'none'
  const height = H * zoom
  const width = (height * image.width) / image.height
  ctx.drawImage(image, (W - width) / 2, (H - height) / 2, width, height)
}

function drawTitleCard(ctx, movie, still) {
  ctx.fillStyle = '#141414'
  ctx.fillRect(0, 0, W, H)
  if (still) drawPoster(ctx, still.image)
  ctx.fillStyle = '#ffffff'
  ctx.font = '600 32px "Figtree Variable", sans-serif'
  ctx.fillText('CINEMAX presents', 48, 62)
  if (!still) {
    ctx.font = '900 110px "Big Shoulders Display", sans-serif'
    ctx.fillText(movie.title.toUpperCase(), 48, H / 2 + 40, W - 96)
  }
}

// Demo "projection": each film's poster in turn, slowly pushing in and cross-fading.
function drawDemo(ctx, stills, list, time) {
  const index = Math.floor(time / SCENE_SECONDS) % stills.length
  const progress = (time % SCENE_SECONDS) / SCENE_SECONDS
  const shot = (i, p, alpha) => {
    ctx.globalAlpha = alpha
    drawPoster(ctx, stills[i].image, 0.92 + p * 0.08)
  }
  const fade = Math.min(1, progress / 0.18)
  if (fade < 1) shot((index + stills.length - 1) % stills.length, 1, 1)
  shot(index, progress, fade)
  ctx.globalAlpha = 1
  ctx.fillStyle = '#fff6e6'
  ctx.font = '900 46px "Big Shoulders Display", sans-serif'
  ctx.fillText(list[index].title.toUpperCase(), 40, H - 30, 380)
  return stills[index].colour
}

function Screen({ movie, demo, still }) {
  const rig = useRig()
  const movies = useMovies()
  const list = useMemo(() => [movie, ...movies.filter((m) => m.status === 'now' && m.id !== movie.id).slice(0, 4)], [movie, movies])
  const sources = useMemo(() => list.map((m) => m.art), [list])
  const stills = useImages(sources)
  const texture = useMemo(() => canvasTexture(W, H, () => {}), [])
  const halo = useMemo(() => canvasTexture(256, 128, (ctx) => {
    ctx.filter = 'blur(16px)'
    ctx.fillStyle = '#fff'
    ctx.fillRect(40, 30, 176, 68)
  }), [])
  const haloMaterial = useRef()
  const spill = useRef()
  const start = useRef(null)
  const drawn = useRef(0)

  const paint = (draw) => {
    draw(texture.image.getContext('2d'))
    texture.needsUpdate = true
  }

  useEffect(() => {
    start.current = null
    if (demo) return
    paint((ctx) => drawTitleCard(ctx, movie, stills[0]))
    if (stills[0]) rig.screenTarget.copy(stills[0].colour)
    rig.screenLevel = 1
  }, [demo, movie, stills, texture, rig])
  useEffect(() => () => { texture.dispose(); halo.dispose() }, [texture, halo])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (demo && stills.length && t - drawn.current > 1 / 20) {
      drawn.current = t
      start.current ??= t
      const time = t - start.current
      paint((ctx) => rig.screenTarget.copy(drawDemo(ctx, stills, list, time)))
      rig.screenLevel = still ? 1 : 1 + Math.sin(time * 2.3) * 0.12 + Math.sin(time * 7.1) * 0.05
    } else if (!demo && !still) {
      rig.screenLevel = 1 + Math.sin(t * 1.7) * 0.03
    }
    haloMaterial.current.color.copy(rig.screen)
    haloMaterial.current.opacity = 0.3 + rig.values.haze * 0.25
    spill.current.color.copy(rig.screen)
    spill.current.opacity = 0.14 * rig.screenLevel
  })

  const { width, height, y, z } = SCREEN
  return (
    <group>
      <group position={[0, y, z]}>
        <mesh position-z={-0.12}>
          <boxGeometry args={[width + 0.5, height + 0.5, 0.2]} />
          <meshStandardMaterial color="#050506" roughness={0.9} />
        </mesh>
        <mesh>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial map={texture} fog={false} />
        </mesh>
        <mesh position-z={-0.19}>
          <planeGeometry args={[width * 1.45, height * 1.9]} />
          <meshBasicMaterial ref={haloMaterial} map={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      {/* picture reflected in the polished stage */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.81, 0.1]}>
        <planeGeometry args={[width * 1.1, 3.6]} />
        <meshBasicMaterial ref={spill} map={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}

export default memo(Screen)
