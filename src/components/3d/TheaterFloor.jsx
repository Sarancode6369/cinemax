import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { HALL, ROWS, SEATS_PER_ROW, rowY, rowZ } from '../../data/seats.js'
import { useRig } from './rig.js'
import { grain, label } from './textures.js'

const dummy = new THREE.Object3D()

// Strips repeated on every row: [x, z offset from the seat row] at step height.
function PerRow({ offsets, size, material }) {
  const ref = useRef()
  useLayoutEffect(() => {
    let i = 0
    ROWS.forEach((_, r) => offsets.forEach(([x, dz]) => {
      dummy.position.set(x, rowY(r) + 0.02, rowZ(r) + dz)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i++, dummy.matrix)
    }))
    ref.current.instanceMatrix.needsUpdate = true
  }, [offsets])
  return (
    <instancedMesh ref={ref} args={[undefined, material, ROWS.length * offsets.length]} frustumCulled={false}>
      <boxGeometry args={size} />
    </instancedMesh>
  )
}

const nose = -HALL.rowPitch / 2 + 0.04
const half = HALL.centreAisle / 2 - 0.08
const side = HALL.halfWidth - 0.65
const blockEnd = HALL.centreAisle / 2 + (SEATS_PER_ROW / 2) * HALL.seatPitch + 0.12

const AISLE_EDGES = [[0, nose]]
const AISLE_RUNS = [[-half, 0], [half, 0]]
const SIDE_STEPS = [[-side, nose], [side, nose]]
const ROW_LIGHTS = [-blockEnd, -HALL.centreAisle / 2 + 0.02, HALL.centreAisle / 2 - 0.02, blockEnd].map((x) => [x, -0.3])

function TheaterFloor() {
  const rig = useRig()
  const carpet = useMemo(() => grain('#1b1718', 0.12, [14, 1]), [])
  const runner = useMemo(() => grain('#1f1f21', 0.14, [1, 1]), [])
  const letters = useMemo(() => ROWS.map((r) => label(r, '#ffffff', null, 96, 96)), [])
  const width = HALL.halfWidth * 2

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, (HALL.front + HALL.rowStart) / 2]} receiveShadow>
        <planeGeometry args={[width, HALL.rowStart - HALL.front + 0.1]} />
        <meshStandardMaterial map={carpet} roughness={0.8} metalness={0.1} />
      </mesh>
      {ROWS.map((row, r) => {
        const last = r === ROWS.length - 1
        const start = rowZ(r) - HALL.rowPitch / 2
        const depth = last ? HALL.back - start : HALL.rowPitch
        return (
          <group key={row}>
            <mesh position={[0, rowY(r) / 2 - 0.05, start + depth / 2]} receiveShadow>
              <boxGeometry args={[width, rowY(r) + 0.1, depth]} />
              <meshStandardMaterial map={carpet} roughness={0.95} />
            </mesh>
            {/* glossy aisle runner catches the LED light */}
            <mesh rotation-x={-Math.PI / 2} position={[0, rowY(r) + 0.003, start + depth / 2]} receiveShadow>
              <planeGeometry args={[HALL.centreAisle - 0.16, depth]} />
              <meshStandardMaterial map={runner} roughness={0.28} metalness={0.45} />
            </mesh>
            {[-0.34, 0.34].map((x) => (
              <mesh key={x} rotation-x={-Math.PI / 2} position={[x, rowY(r) + 0.008, rowZ(r)]}>
                <planeGeometry args={[0.28, 0.28]} />
                <meshBasicMaterial map={letters[r]} transparent />
              </mesh>
            ))}
          </group>
        )
      })}
      <PerRow offsets={AISLE_EDGES} size={[HALL.centreAisle - 0.2, 0.025, 0.05]} material={rig.led.step} />
      <PerRow offsets={AISLE_RUNS} size={[0.05, 0.025, HALL.rowPitch]} material={rig.led.silver} />
      <PerRow offsets={SIDE_STEPS} size={[1, 0.025, 0.05]} material={rig.led.red} />
      <PerRow offsets={ROW_LIGHTS} size={[0.07, 0.04, 0.16]} material={rig.led.step} />
    </group>
  )
}

export default memo(TheaterFloor)
