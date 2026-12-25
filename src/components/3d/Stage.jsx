import { memo, useMemo } from 'react'
import { HALL } from '../../data/seats.js'
import { useRig } from './rig.js'
import { canvasTexture } from './textures.js'

function Stage() {
  const rig = useRig()
  const planks = useMemo(() => canvasTexture(256, 256, (ctx) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = ['#1c1c1c', '#232323', '#181818'][i % 3]
      ctx.fillRect(0, i * 32, 256, 31)
    }
  }, [6, 1]), [])
  const width = HALL.halfWidth * 2 - 2.6
  return (
    <group>
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.8, 3.4]} />
        <meshStandardMaterial map={planks} roughness={0.22} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.2, 2]} receiveShadow>
        <boxGeometry args={[width * 0.7, 0.4, 0.6]} />
        <meshStandardMaterial color="#141414" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.78, 1.72]} material={rig.led.silver}>
        <boxGeometry args={[width, 0.04, 0.03]} />
      </mesh>
      <mesh position={[0, 0.38, 2.32]} material={rig.led.red}>
        <boxGeometry args={[width * 0.7, 0.04, 0.03]} />
      </mesh>
    </group>
  )
}

export default memo(Stage)
