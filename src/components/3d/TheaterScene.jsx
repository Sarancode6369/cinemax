import { memo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import CameraRig from './CameraRig.jsx'
import CinemaHall from './CinemaHall.jsx'
import Lighting from './Lighting.jsx'
import Effects from './Effects.jsx'
import Volumetrics from './Volumetrics.jsx'
import { createRig, RigContext } from './rig.js'
import SeatGrid from './SeatGrid.jsx'

function TheaterScene({ movie, seats, selected, look, view, low, mode, demo, still, onSeatClick, onSeatHover, paused, onReady }) {
  const [rig] = useState(() => createRig(mode))
  const [slow, setSlow] = useState(false)
  return (
    <Canvas
      shadows={low ? false : 'percentage'}
      frameloop={paused ? 'never' : 'always'}
      dpr={slow ? 1 : low ? [1, 1.25] : [1, 1.5]}
      gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping }}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false // the hall is static: render shadows only when asked
        gl.shadowMap.needsUpdate = true
        // wait for two frames so the loading overlay covers shader set-up
        requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()))
      }}
    >
      {/* drop the resolution if the device can't keep up */}
      <PerformanceMonitor onDecline={() => setSlow(true)} />
      <color attach="background" args={['#080808']} />
      <PerspectiveCamera makeDefault fov={48} near={0.1} far={220} />
      <CameraRig view={view} still={still} />
      <RigContext.Provider value={rig}>
        {/* Lighting mounts first so it updates the rig before anything reads it */}
        <Lighting mode={mode} low={low} still={still} />
        <CinemaHall movie={movie} demo={demo} still={still} />
        <Volumetrics low={low} still={still} />
        <SeatGrid low={low} seats={seats} selected={selected} look={look} onSeatClick={onSeatClick} onSeatHover={onSeatHover} />
        <Effects low={low} />
      </RigContext.Provider>
    </Canvas>
  )
}

export default memo(TheaterScene)
