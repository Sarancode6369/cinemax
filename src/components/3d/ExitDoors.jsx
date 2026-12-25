import { memo, useMemo } from 'react'
import { HALL, rowY } from '../../data/seats.js'
import { label } from './textures.js'

export const DOORS = [
  { side: -1, z: 4, y: 0 },
  { side: 1, z: 4, y: 0 },
  { side: -1, z: 19.8, y: rowY(9) },
  { side: 1, z: 19.8, y: rowY(9) },
]

function Door({ side, z, y, sign }) {
  return (
    <group position={[side * (HALL.halfWidth - 0.24), y, z]} rotation-y={-side * Math.PI / 2}>
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[1.5, 2.4, 0.06]} />
        <meshStandardMaterial color="#0c0b0e" />
      </mesh>
      {[-0.34, 0.34].map((x) => (
        <group key={x} position={[x, 1.17, 0.05]}>
          <mesh>
            <boxGeometry args={[0.64, 2.26, 0.05]} />
            <meshStandardMaterial color="#2a2a2d" roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position={[0, -0.1, 0.05]}>
            <boxGeometry args={[0.44, 0.06, 0.05]} />
            <meshStandardMaterial color="#c9ccd4" metalness={1} roughness={0.25} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.68, 0.08]}>
        <planeGeometry args={[0.9, 0.34]} />
        <meshBasicMaterial map={sign} color={[1.7, 1.7, 1.7]} />
      </mesh>
      <pointLight position={[0, 2.5, 0.5]} color="#f32f35" intensity={2.5} distance={4} />
    </group>
  )
}

function ExitDoors({ side }) {
  const sign = useMemo(() => label('EXIT', '#ffffff', '#b8151c'), [])
  return DOORS.filter((d) => d.side === side).map((d) => <Door key={d.z} {...d} sign={sign} />)
}

export default memo(ExitDoors)
