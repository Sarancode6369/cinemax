import { Suspense, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles, useCursor } from '@react-three/drei'
import { useSafeTexture } from './useSafeTexture.js'
import * as THREE from 'three'

const { damp: rawDamp } = THREE.MathUtils
// a long pause must not turn into one huge animation step
const damp = (a, b, k, dt) => rawDamp(a, b, k, Math.min(dt, 0.1))

function Poster({ url, offset, still, onClick }) {
  const group = useRef()
  const art = useRef()
  const frame = useRef()
  const texture = useSafeTexture(url)
  const [hover, setHover] = useState(false)
  useCursor(hover)
  const depth = Math.abs(offset)

  useFrame((_, dt) => {
    const g = group.current
    const k = still ? 1000 : 6
    g.position.x = damp(g.position.x, offset * 1.25, k, dt)
    g.position.z = damp(g.position.z, -depth * 1.15, k, dt)
    g.rotation.y = damp(g.rotation.y, -offset * 0.38, k, dt)
    const shade = damp(art.current.color.r, 1 - depth * 0.32, k, dt)
    art.current.color.setScalar(shade)
    frame.current.color.set(offset === 0 ? '#f32f35' : '#303030')
  })

  return (
    <group ref={group}>
      <mesh position-z={-0.01}>
        <planeGeometry args={[2.08, 3.08]} />
        <meshBasicMaterial ref={frame} toneMapped={false} />
      </mesh>
      <mesh
        onClick={(e) => { e.stopPropagation(); onClick() }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true) }}
        onPointerOut={() => setHover(false)}
      >
        <planeGeometry args={[2, 3]} />
        <meshBasicMaterial ref={art} map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}

// A soft cone of light, as if from the projection booth.
function Beam() {
  return (
    <mesh position={[0, 1.2, -2.6]}>
      <coneGeometry args={[3.6, 6.5, 48, 1, true]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        vertexShader="varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
        fragmentShader="varying vec2 vUv; void main(){ gl_FragColor = vec4(0.85, 0.87, 0.92, smoothstep(0.05, 0.5, vUv.y) * (1.0 - smoothstep(0.52, 0.76, vUv.y)) * 0.16); }"
      />
    </mesh>
  )
}

function Stage({ movies, active, onSelect, onOpen, still }) {
  const rig = useRef()
  const width = useThree((s) => s.viewport.width)
  const n = movies.length

  useFrame(({ pointer }, dt) => {
    rig.current.rotation.y = damp(rig.current.rotation.y, still ? 0 : pointer.x * 0.12, 4, dt)
    rig.current.rotation.x = damp(rig.current.rotation.x, still ? 0 : -pointer.y * 0.06, 4, dt)
  })

  return (
    <group ref={rig} scale={Math.min(1.12, width / 5)}>
      <Beam />
      {movies.map((m, i) => {
        const offset = ((i - active + n + Math.floor(n / 2)) % n) - Math.floor(n / 2)
        return (
          <Suspense key={m.id} fallback={null}>
            <Poster key={m.art} url={m.art} offset={offset} still={still} onClick={() => (offset ? onSelect(i) : onOpen(m))} />
          </Suspense>
        )
      })}
      <Sparkles count={90} scale={[8, 5, 4]} size={2.2} speed={still ? 0 : 0.25} color="#ffffff" opacity={0.6} />
    </group>
  )
}

export default function PosterStage({ paused, ...props }) {
  return (
    <Canvas frameloop={paused ? 'never' : 'always'} dpr={[1, 1.5]} camera={{ position: [0, 0, 7.6], fov: 35 }} gl={{ alpha: true }}>
      <Stage {...props} />
    </Canvas>
  )
}
