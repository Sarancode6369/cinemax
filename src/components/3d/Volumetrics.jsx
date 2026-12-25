// Spotlights, their visible beams and the dust drifting inside them.
import { memo, useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { HALL } from '../../data/seats.js'
import { useRig } from './rig.js'

const HEIGHT = 9
const RADIUS = 1.7
export const BEAMS = [-3.8, 3.8].flatMap((x, i) => [7, 12, 17].map((z, j) => ({
  x, z, phase: i * 2 + j * 1.3, colour: ['#ffffff', '#ff7a7e', '#dfe2ea'][j],
})))

const coneShader = {
  vertexShader: `
    varying vec3 vNormal; varying vec3 vView; varying vec3 vWorld; varying float vH;
    void main() {
      vH = uv.y;
      vNormal = normalize(normalMatrix * normal);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vView = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform vec3 uColor; uniform float uOpacity; uniform float uTime;
    varying vec3 vNormal; varying vec3 vView; varying vec3 vWorld; varying float vH;
    void main() {
      // thin at the silhouette and near the floor, with slowly moving haze
      float edge = pow(abs(dot(normalize(vNormal), normalize(vView))), 2.5);
      float haze = 0.8 + 0.2 * sin(vWorld.x * 2.1 + uTime * 0.6) * sin(vWorld.y * 1.7 - uTime * 0.4) * sin(vWorld.z * 1.3);
      float fall = pow(vH, 1.6) * smoothstep(0.0, 0.25, vH);
      gl_FragColor = vec4(uColor, uOpacity * edge * fall * haze);
    }`,
}

const dustShader = {
  vertexShader: `
    uniform float uTime; uniform float uScale; attribute float seed;
    void main() {
      vec3 p = position;
      p.y = -mod(-p.y + uTime * (0.05 + seed * 0.08), ${HEIGHT.toFixed(1)});
      p.x += sin(uTime * 0.3 + seed * 40.0) * 0.12;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_PointSize = uScale * (0.016 + seed * 0.018) / -mv.z;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform float uOpacity;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      gl_FragColor = vec4(1.0, 0.95, 0.85, uOpacity * smoothstep(0.5, 0.1, d));
    }`,
}

function dust(count) {
  const position = new Float32Array(count * 3)
  const seed = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const down = ((i * 0.618034) % 1) * HEIGHT
    const r = Math.sqrt((i * 0.754877) % 1) * (0.2 + (down / HEIGHT) * RADIUS * 0.8)
    const a = i * 2.39996
    position.set([Math.cos(a) * r, -down, Math.sin(a) * r], i * 3)
    seed[i] = (i * 0.569840) % 1
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(position, 3))
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 1))
  return g
}

function Beam({ beam, low, still, lit, cone, motes }) {
  const rig = useRig()
  const group = useRef()
  const light = useRef()
  const target = useMemo(() => new THREE.Object3D(), [])
  const viewport = useThree((s) => s.viewport)
  const size = useThree((s) => s.size)

  const materials = useMemo(() => {
    const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }
    return {
      cone: new THREE.ShaderMaterial({ ...coneShader, ...additive, uniforms: { uColor: { value: new THREE.Color(beam.colour) }, uOpacity: { value: 0 }, uTime: { value: 0 } } }),
      dust: new THREE.ShaderMaterial({ ...dustShader, ...additive, uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 }, uScale: { value: 500 } } }),
    }
  }, [beam])
  useEffect(() => () => { materials.cone.dispose(); materials.dust.dispose() }, [materials])

  useFrame(({ clock }) => {
    const v = rig.values
    const t = still ? 0 : clock.elapsedTime
    const swayX = Math.sin(t * 0.25 + beam.phase) * 0.14
    const swayZ = Math.cos(t * 0.19 + beam.phase) * 0.1
    group.current.rotation.set(swayZ, 0, swayX)
    target.position.set(beam.x + Math.sin(swayX) * HEIGHT, HALL.height - 0.3 - HEIGHT, beam.z - Math.sin(swayZ) * HEIGHT)
    target.updateMatrixWorld()
    if (light.current) light.current.intensity = v.spot * (1 + Math.sin(t * 0.8 + beam.phase) * 0.1)
    materials.cone.uniforms.uOpacity.value = v.beam * 0.14
    materials.cone.uniforms.uTime.value = t
    materials.dust.uniforms.uOpacity.value = v.beam * 0.38
    materials.dust.uniforms.uTime.value = t
    materials.dust.uniforms.uScale.value = size.height * viewport.dpr
  })

  const apex = [beam.x, HALL.height - 0.3, beam.z]
  return (
    <>
      <group ref={group} position={apex}>
        <mesh geometry={cone} material={materials.cone} />
        <points geometry={motes} material={materials.dust} frustumCulled={false} />
      </group>
      {lit && <spotLight ref={light} position={apex} target={target} angle={low ? 0.6 : 0.36} penumbra={0.9} distance={18} decay={1.6} color={beam.colour} />}
    </>
  )
}

function Volumetrics({ low, still }) {
  const cone = useMemo(() => new THREE.CylinderGeometry(0.18, RADIUS, HEIGHT, 40, 1, true).translate(0, -HEIGHT / 2, 0), [])
  const motes = useMemo(() => dust(low ? 70 : 160), [low])
  const group = useRef()
  useFrame(({ camera }) => { group.current.visible = camera.position.y < HALL.height + 1 })
  return (
    <group ref={group}>
      {BEAMS.map((beam, i) => <Beam key={i} beam={beam} low={low} still={still} lit={!low || i % 3 === 1} cone={cone} motes={motes} />)}
    </group>
  )
}

export default memo(Volumetrics)
