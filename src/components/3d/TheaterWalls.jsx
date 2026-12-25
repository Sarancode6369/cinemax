import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { HALL } from '../../data/seats.js'
import ExitDoors from './ExitDoors.jsx'
import { SCREEN } from './Screen.jsx'
import { useRig } from './rig.js'
import { grain } from './textures.js'

const dummy = new THREE.Object3D()
const DEPTH = HALL.back - HALL.front
const MID = (HALL.back + HALL.front) / 2

function curtain(width, height, folds) {
  const g = new THREE.PlaneGeometry(width, height, folds * 8, 1)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / width) * folds * Math.PI * 2) * 0.09)
  g.computeVertexNormals()
  return g
}

// Upholstered wall panels of staggered heights, each with a lit edge.
const PANELS = Array.from({ length: 24 }, (_, i) => ({
  z: HALL.front + 1 + i * 0.9,
  height: [3.6, 2.6, 4.2, 3][i % 4],
  y: [6.2, 6.6, 6, 6.5][i % 4],
  depth: i % 2 ? 0.22 : 0.4,
  wine: i % 3 !== 2,
}))

function Panels({ side }) {
  const rig = useRig()
  const soft = useRef()
  const edge = useRef()
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 3, 0.08), [])

  useLayoutEffect(() => {
    PANELS.forEach((p, i) => {
      dummy.position.set(side * (HALL.halfWidth - p.depth / 2), p.y, p.z)
      dummy.scale.set(p.depth, p.height, 0.72)
      dummy.updateMatrix()
      soft.current.setMatrixAt(i, dummy.matrix)
      soft.current.setColorAt(i, new THREE.Color(p.wine ? '#2b2b2e' : '#1a1a1c'))
      dummy.position.set(side * (HALL.halfWidth - 0.06), p.y, p.z + 0.42)
      dummy.scale.set(0.04, p.height - 0.2, 0.07)
      dummy.updateMatrix()
      edge.current.setMatrixAt(i, dummy.matrix)
    })
    dummy.scale.set(1, 1, 1)
    soft.current.instanceMatrix.needsUpdate = edge.current.instanceMatrix.needsUpdate = true
    soft.current.instanceColor.needsUpdate = true
  }, [side])

  return (
    <>
      <instancedMesh ref={soft} args={[geometry, undefined, PANELS.length]} frustumCulled={false} receiveShadow>
        <meshStandardMaterial roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={edge} args={[undefined, rig.led[side < 0 ? 'red' : 'crimson'], PANELS.length]} frustumCulled={false}>
        <boxGeometry />
      </instancedMesh>
    </>
  )
}

// A sweeping LED ribbon that falls from the back of the hall towards the screen.
function Ribbon({ side }) {
  const rig = useRig()
  const geometry = useMemo(() => {
    const x = side * (HALL.halfWidth - 0.2)
    const points = [[5.4, 20.8], [5.3, 16], [4.6, 11], [3, 6.5], [2.7, 3.5], [3.4, 1], [4.6, -1.2]].map(([y, z]) => new THREE.Vector3(x, y, z))
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 160, 0.05, 8)
  }, [side])
  return <mesh geometry={geometry} material={rig.led.red} />
}

function SideWall({ side }) {
  const rig = useRig()
  return (
    <group>
      <mesh position={[side * HALL.halfWidth, HALL.height / 2, MID]} rotation-y={-side * Math.PI / 2} receiveShadow>
        <planeGeometry args={[DEPTH, HALL.height]} />
        <meshStandardMaterial color="#101010" roughness={0.95} />
      </mesh>
      <Panels side={side} />
      <Ribbon side={side} />
      {[['blue', 0.2], ['blue', HALL.height - 0.45]].map(([led, y]) => (
        <mesh key={y} position={[side * (HALL.halfWidth - 0.1), y, MID]} material={rig.led[led]}>
          <boxGeometry args={[0.05, 0.08, DEPTH - 0.4]} />
        </mesh>
      ))}
      {[2.5, 7.5, 12.5, 17.5].map((z) => (
        <mesh key={z} position={[side * (HALL.halfWidth - 0.3), HALL.height - 1, z]} rotation-z={side * 0.25}>
          <boxGeometry args={[0.35, 0.55, 0.8]} />
          <meshStandardMaterial color="#0b0b0e" roughness={0.5} />
        </mesh>
      ))}
      <ExitDoors side={side} />
    </group>
  )
}

function TheaterWalls() {
  const left = useRef()
  const right = useRef()
  const front = useRef()
  const back = useRef()
  const beam = useRef()
  const velvet = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6e0d12', map: grain('#dddddd', 0.12, [4, 12]), roughness: 0.8, side: THREE.DoubleSide }), [])
  const drape = useMemo(() => curtain(1.5, HALL.height, 5), [])

  // Hide whichever wall the camera is behind, so outside views stay clear.
  useFrame(({ camera }) => {
    const { x, y, z } = camera.position
    left.current.visible = x > -HALL.halfWidth + 0.2
    right.current.visible = x < HALL.halfWidth - 0.2
    front.current.visible = z > HALL.front
    back.current.visible = z < HALL.back - 0.2
    // no beam across the picture for someone sitting down
    beam.current.visible = z < HALL.back - 0.2 && y < HALL.height && y > 5
  })

  // Projector beam from the booth to the screen.
  useLayoutEffect(() => {
    const from = new THREE.Vector3(0, HALL.height - 1, HALL.back - 0.3)
    const to = new THREE.Vector3(0, SCREEN.y, HALL.front + 0.3)
    dummy.position.copy(from).lerp(to, 0.5)
    dummy.lookAt(to)
    dummy.rotateX(-Math.PI / 2)
    beam.current.position.copy(dummy.position)
    beam.current.quaternion.copy(dummy.quaternion)
    beam.current.scale.set(1, from.distanceTo(to), 0.4)
    dummy.rotation.set(0, 0, 0)
  }, [])

  const width = HALL.halfWidth * 2
  return (
    <>
      <group ref={left}><SideWall side={-1} /></group>
      <group ref={right}><SideWall side={1} /></group>

      <group ref={front}>
        <mesh position={[0, HALL.height / 2, HALL.front]}>
          <planeGeometry args={[width, HALL.height]} />
          <meshStandardMaterial color="#0b0b0b" roughness={1} />
        </mesh>
        {[-6.2, 6.2].map((x) => <mesh key={x} geometry={drape} material={velvet} position={[x, HALL.height / 2, HALL.front + 0.2]} />)}
        <mesh position={[0, HALL.height - 1.3, HALL.front + 0.3]} rotation-z={Math.PI / 2} material={velvet}>
          <cylinderGeometry args={[0.45, 0.45, 13.4, 24]} />
        </mesh>
      </group>

      <group ref={back}>
        <group position={[0, 0, HALL.back]} rotation-y={Math.PI}>
          <mesh position-y={HALL.height / 2}>
            <planeGeometry args={[width, HALL.height]} />
            <meshStandardMaterial color="#141414" roughness={0.95} />
          </mesh>
          {[-5.4, -3, 3, 5.4].map((x) => (
            <mesh key={x} position={[x, 6.6, 0.06]}>
              <boxGeometry args={[1.8, 3, 0.1]} />
              <meshStandardMaterial color="#242424" roughness={1} />
            </mesh>
          ))}
          <mesh position={[0, HALL.height - 1, 0.08]}>
            <boxGeometry args={[2.4, 0.9, 0.12]} />
            <meshStandardMaterial color="#08080a" />
          </mesh>
          <mesh position={[0, HALL.height - 1, 0.16]}>
            <circleGeometry args={[0.18, 24]} />
            <meshBasicMaterial color={[3.4, 3.4, 3.4]} />
          </mesh>
        </group>
      </group>

      <mesh ref={beam}>
        <cylinderGeometry args={[3.9, 0.15, 1, 4, 1, true]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.022} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  )
}

export default memo(TheaterWalls)
