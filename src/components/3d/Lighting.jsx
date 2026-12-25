import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { HALL } from '../../data/seats.js'
import { MODES } from '../../data/lighting.js'
import { useRig } from './rig.js'
import { SCREEN } from './Screen.jsx'

RectAreaLightUniformsLib.init()

const MID = new THREE.Vector3(0, 2, 10)
const COOL = new THREE.Color('#c9ccd4')
const WARM = new THREE.Color('#f0d6d6')
const NEUTRAL = new THREE.Color('#fff4e8')
const SKY = new THREE.Color('#b8b8b8')
const GROUND = new THREE.Color('#3a0a0c')

function Lighting({ mode, low, still }) {
  const rig = useRig()
  const { scene, gl, camera } = useThree()
  const ambient = useRef()
  const hemi = useRef()
  const sun = useRef()
  const area = useRef()
  const fill = useRef()
  const walls = useRef([])
  const fog = useMemo(() => new THREE.Fog('#080808', 20, 90), [])

  useLayoutEffect(() => {
    scene.fog = fog
    return () => { scene.fog = null }
  }, [scene, fog])

  useFrame(({ clock }, dt) => {
    const v = rig.values
    const goal = MODES[mode]
    const step = 1 - Math.exp(-3 * Math.min(dt, 0.25))
    for (const key in goal) if (typeof goal[key] === 'number') v[key] += (goal[key] - v[key]) * step
    const t = still ? 0 : clock.elapsedTime
    const breathe = 1 + Math.sin(t * 0.9) * 0.05

    ambient.current.intensity = v.ambient * (low ? 2.2 : 1) + (low ? 0.3 : 0)
    // slow drift between silver and a faint warm white
    ambient.current.color.copy(COOL).lerp(WARM, 0.5 + 0.5 * Math.sin(t * 0.12))
    ambient.current.color.lerp(NEUTRAL, v.neutral)
    hemi.current.intensity = v.hemi * (low ? 1.6 : 1)
    hemi.current.color.copy(SKY).lerp(NEUTRAL, v.neutral)
    hemi.current.groundColor.copy(GROUND).lerp(NEUTRAL, v.neutral * 0.5)
    sun.current.intensity = v.sun
    scene.environmentIntensity = v.env
    gl.toneMappingExposure = v.exposure

    rig.screen.lerp(rig.screenTarget, step)
    const picture = v.screen * rig.screenLevel
    if (area.current) {
      area.current.color.copy(rig.screen)
      area.current.intensity = picture
    }
    if (fill.current) {
      fill.current.color.copy(rig.screen)
      fill.current.intensity = picture * 22
    }
    walls.current.forEach((l, i) => l && (l.intensity = v.wall * (1 + Math.sin(t * 1.3 + i * 1.7) * 0.08)))

    for (const key of ['silver', 'crimson', 'red', 'white', 'step']) {
      const wave = key === 'crimson' || key === 'silver' ? 1 + Math.sin(t * 0.7 + (key === 'silver' ? 0 : 2)) * 0.12 : breathe
      rig.led[key].color.copy(rig.base[key]).multiplyScalar(v[key] * wave)
    }
    rig.led.cup.color.copy(rig.base.cup).multiplyScalar(0.5 + v.silver * 0.45)
    rig.uniforms.uRim.value = v.rim
    rig.uniforms.uSelfLit.value = v.selfLit

    // atmospheric depth, measured from wherever the camera is
    const distance = camera.position.distanceTo(MID)
    fog.near = Math.max(1, distance - 6)
    fog.far = distance + 42 / Math.max(v.haze, 0.15)
  })

  return (
    <>
      <ambientLight ref={ambient} />
      <hemisphereLight ref={hemi} args={['#b8b8b8', '#3a0a0c']} />
      <directionalLight
        ref={sun}
        position={[6, 18, 4]}
        target-position={[0, 0, 10]}
        color="#fff6f0"
        castShadow={!low}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={4}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-far={55}
      />
      {low ? (
        <pointLight ref={fill} position={[0, SCREEN.y, SCREEN.z + 4]} distance={28} />
      ) : (
        <rectAreaLight ref={area} width={SCREEN.width} height={SCREEN.height} position={[0, SCREEN.y, SCREEN.z + 0.1]} rotation-y={Math.PI} />
      )}
      {/* wall washes; red bounce from the velvet */}
      {!low && [[-1, 5], [1, 5], [-1, 15], [1, 15]].map(([side, z], i) => (
        <pointLight key={i} ref={(l) => (walls.current[i] = l)} position={[side * (HALL.halfWidth - 1.6), 4.8, z]} color={z < 10 ? '#d8dbe2' : '#f32f35'} />
      ))}
      <Environment resolution={low ? 64 : 128} frames={1}>
        <Lightformer form="rect" intensity={3} color="#e8ebf2" position={[0, 3, -8]} scale={[12, 5, 1]} />
        <Lightformer form="rect" intensity={2} color="#f32f35" position={[-8, 1, 0]} rotation-y={Math.PI / 2} scale={[10, 1.5, 1]} />
        <Lightformer form="rect" intensity={2} color="#c8ccd4" position={[8, 3, 0]} rotation-y={-Math.PI / 2} scale={[10, 1.5, 1]} />
        <Lightformer form="circle" intensity={2} position={[0, 8, 2]} rotation-x={Math.PI / 2} scale={3} />
      </Environment>
    </>
  )
}

export default memo(Lighting)
