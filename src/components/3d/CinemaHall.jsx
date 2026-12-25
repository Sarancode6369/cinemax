import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { HALL } from '../../data/seats.js'
import { useRig } from './rig.js'
import { BEAMS } from './Volumetrics.jsx'
import Screen from './Screen.jsx'
import Stage from './Stage.jsx'
import TheaterFloor from './TheaterFloor.jsx'
import TheaterWalls from './TheaterWalls.jsx'

const dummy = new THREE.Object3D()
const DEPTH = HALL.back - HALL.front
const MID = (HALL.back + HALL.front) / 2

function Instances({ points, material, children, flat }) {
  const ref = useRef()
  useLayoutEffect(() => {
    points.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z)
      dummy.rotation.set(flat ? Math.PI / 2 : 0, 0, 0)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    dummy.rotation.set(0, 0, 0)
    ref.current.instanceMatrix.needsUpdate = true
  }, [points, flat])
  return (
    <instancedMesh ref={ref} args={[undefined, material, points.length]} frustumCulled={false}>
      {children}
    </instancedMesh>
  )
}

const tiles = Array.from({ length: 5 }, (_, i) => Array.from({ length: 10 }, (_, j) => [
  -HALL.halfWidth + 1.4 + i * 2.8, HALL.height - 0.12 - ((i + j) % 2) * 0.08, HALL.front + 1.2 + j * 2.27,
])).flat()
const decorative = Array.from({ length: 90 }, (_, i) => [
  (((i * 0.6180339) % 1) - 0.5) * (HALL.halfWidth * 2 - 2), HALL.height - 0.3, HALL.front + 0.5 + ((i * 0.7548777) % 1) * (DEPTH - 1),
])
const spots = BEAMS.map((b) => [b.x, HALL.height - 0.29, b.z])

function Ceiling() {
  const rig = useRig()
  const group = useRef()
  useFrame(({ camera }) => { group.current.visible = camera.position.y < HALL.height })
  const lamp = useMemo(() => new THREE.MeshBasicMaterial({ color: [3.2, 2.9, 2.4] }), [])

  const strip = (led, x, z, width, depth, y = HALL.height - 0.34) => (
    <mesh key={`${led}${x}${z}${y}`} position={[x, y, z]} material={rig.led[led]}>
      <boxGeometry args={[width, 0.05, depth]} />
    </mesh>
  )
  const edge = HALL.halfWidth - 0.7
  return (
    <group ref={group}>
      <mesh rotation-x={Math.PI / 2} position={[0, HALL.height, MID]}>
        <planeGeometry args={[HALL.halfWidth * 2, DEPTH]} />
        <meshStandardMaterial color="#080808" roughness={1} />
      </mesh>
      <Instances points={tiles}>
        <boxGeometry args={[2.55, 0.2, 2.05]} />
        <meshStandardMaterial color="#1c1c1e" roughness={0.95} />
      </Instances>
      {/* blue edges, purple neon accents, soft white runs */}
      {[-edge, edge].map((x) => strip('blue', x, MID, 0.12, DEPTH - 1.2))}
      {[HALL.front + 0.6, HALL.back - 0.6].map((z) => strip('blue', 0, z, edge * 2, 0.12))}
      {[-4.6, 4.6].map((x) => strip('purple', x, MID, 0.09, DEPTH - 3))}
      {[6.6, 13.3].map((z) => strip('purple', 0, z, 9.2, 0.09))}
      {[-1.9, 1.9].map((x) => strip('white', x, MID, 0.07, DEPTH - 2))}
      <Instances points={decorative} material={rig.led.white} flat>
        <circleGeometry args={[0.035, 8]} />
      </Instances>
      <Instances points={spots} material={lamp} flat>
        <circleGeometry args={[0.2, 20]} />
      </Instances>
    </group>
  )
}

function Speakers() {
  return [-6.1, 6.1].map((x) => (
    <group key={x} position={[x, 0.8, 0.3]} rotation-y={-Math.sign(x) * 0.25}>
      {[0.65, 2, 3.15].map((y, i) => (
        <group key={y} position-y={y}>
          <mesh castShadow>
            <boxGeometry args={[1.05 - i * 0.08, i === 2 ? 0.95 : 1.3, 0.75]} />
            <meshStandardMaterial color="#111115" roughness={0.45} />
          </mesh>
          {[-0.3, 0.22].map((dy, j) => (
            <mesh key={dy} position={[0, dy * (i === 2 ? 0.7 : 1), 0.39]}>
              <torusGeometry args={[j ? 0.14 : 0.27, 0.035, 8, 28]} />
              <meshStandardMaterial color="#6c6f79" metalness={0.9} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  ))
}

function CinemaHall({ movie, demo, still }) {
  return (
    <group>
      <TheaterFloor />
      <Stage />
      <Screen movie={movie} demo={demo} still={still} />
      <Speakers />
      <TheaterWalls />
      <Ceiling />
    </group>
  )
}

export default memo(CinemaHall)
