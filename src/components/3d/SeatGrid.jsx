import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { createSeatModel } from './Seat.jsx'
import { useRig } from './rig.js'
import { label } from './textures.js'

import { SEAT_COLOURS } from '../../data/seatColours.js'

const dummy = new THREE.Object3D()
const GLOW = { selected: new THREE.Color('#2b7bff').multiplyScalar(0.45), hover: new THREE.Color('#ffffff').multiplyScalar(0.22) }

// Adds to the velvet shader: a silver rim light, a little self-light so status
// colours read in the dark, and a per-seat glow for hover and selection.
function addSeatGlow(material, uniforms) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aGlow;\nvarying vec3 vGlow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGlow;\nuniform float uRim;\nuniform float uSelfLit;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
        totalEmissiveRadiance += vGlow + diffuseColor.rgb * uSelfLit + vec3(0.55, 0.57, 0.62) * rim * uRim;`)
  }
}

function SeatGrid({ seats, selected, look, low, onSeatClick, onSeatHover }) {
  const rig = useRig()
  const model = useMemo(() => {
    const m = createSeatModel(low)
    addSeatGlow(m.upholstery.material, rig.uniforms)
    m.upholstery.geometry.setAttribute('aGlow', new THREE.InstancedBufferAttribute(new Float32Array(seats.length * 3), 3))
    return m
  }, [rig, seats.length, low])
  const cups = useRef()
  const glows = useRef([])
  const upholstery = useRef()
  const trim = useRef()
  const metal = useRef()
  const hit = useRef()
  const hovered = useRef(-1)
  const colours = useRef([]) // what each seat currently looks like
  const lifts = useRef(new Float32Array(seats.length))
  const moving = useRef(new Set())
  const gl = useThree((s) => s.gl)

  const outlines = useRef()
  const premium = useMemo(() => seats.filter((s) => s.tier === 'Premium'), [seats])
  const silver = useMemo(() => new THREE.MeshBasicMaterial({ color: '#d5d8de' }), [])
  // One white number plate per seat number, shared by all rows.
  const plates = useMemo(() => [...new Set(seats.map((s) => s.number))].map((n) => ({
    seats: seats.filter((s) => s.number === n),
    material: new THREE.MeshBasicMaterial({ map: label(String(n), '#ffffff', null, 128, 72), transparent: true, depthWrite: false }),
  })), [seats])
  const numberMeshes = useRef([])

  const goal = useMemo(() => new THREE.Color(), [])
  const target = useMemo(() => seats.map(() => new THREE.Color()), [seats])

  const setMatrix = (mesh, seat, lift) => {
    const [x, y, z] = seat.position
    dummy.position.set(x, y + lift, z)
    dummy.updateMatrix()
    mesh.setMatrixAt(seat.index, dummy.matrix)
  }

  // Number plates and Premium piping ride up with their seat on hover.
  const setExtras = (seat, lift) => {
    const [x, y, z] = seat.position
    dummy.position.set(x, y + lift, z)
    dummy.updateMatrix()
    const plate = numberMeshes.current[seat.number - 1]
    const row = plates[seat.number - 1].seats.indexOf(seat)
    plate.setMatrixAt(row, dummy.matrix)
    plate.instanceMatrix.needsUpdate = true
    const p = premium.indexOf(seat)
    if (p >= 0) {
      outlines.current.setMatrixAt(p, dummy.matrix)
      outlines.current.instanceMatrix.needsUpdate = true
    }
  }

  useLayoutEffect(() => {
    for (const seat of seats) {
      setExtras(seat, 0)
      for (const mesh of [upholstery, trim, metal, cups]) setMatrix(mesh.current, seat, 0)
      dummy.position.set(seat.position[0], seat.position[1] + 0.7, seat.position[2] + 0.05)
      dummy.updateMatrix()
      hit.current.setMatrixAt(seat.index, dummy.matrix)
    }
    for (const mesh of [upholstery, trim, metal, cups, hit]) {
      mesh.current.instanceMatrix.needsUpdate = true
      mesh.current.computeBoundingSphere()
    }
    for (const mesh of [outlines.current, ...numberMeshes.current]) mesh.computeBoundingSphere()
    gl.shadowMap.needsUpdate = true
    gl.domElement.dataset.seats = upholstery.current.count
  }, [seats, gl])

  // Selection changes only retarget colours; React does not rebuild any meshes.
  useLayoutEffect(() => {
    for (const seat of seats) {
      const status = selected.has(seat.id) ? 'selected' : seat.status
      target[seat.index].set(SEAT_COLOURS[look][status])
      if (!colours.current[seat.index]) {
        colours.current[seat.index] = target[seat.index].clone()
        upholstery.current.setColorAt(seat.index, target[seat.index])
      }
      moving.current.add(seat.index)
    }
    upholstery.current.instanceColor.needsUpdate = true
  }, [seats, selected, look, target, model])

  useEffect(() => () => Object.values(model).forEach((p) => { p.geometry.dispose(); p.material?.dispose() }), [model])
  useEffect(() => () => { document.body.style.cursor = '' }, [])

  useFrame((_, dt) => {
    if (!moving.current.size) return
    const step = 1 - Math.exp(-14 * Math.min(dt, 0.1))
    for (const i of moving.current) {
      const seat = seats[i]
      const isHovered = hovered.current === i
      goal.copy(target[i])
      const colour = colours.current[i].lerp(goal, step)
      upholstery.current.setColorAt(i, colour)

      const glowGoal = selected.has(seat.id) ? GLOW.selected : isHovered && seat.status === 'available' ? GLOW.hover : null
      const glow = (glows.current[i] ??= new THREE.Color(0, 0, 0))
      glow.r += ((glowGoal?.r ?? 0) - glow.r) * step
      glow.g += ((glowGoal?.g ?? 0) - glow.g) * step
      glow.b += ((glowGoal?.b ?? 0) - glow.b) * step
      upholstery.current.geometry.attributes.aGlow.setXYZ(i, glow.r, glow.g, glow.b)
      const liftGoal = isHovered && seat.status === 'available' ? 0.09 : 0
      lifts.current[i] += (liftGoal - lifts.current[i]) * step
      for (const mesh of [upholstery, trim, metal, cups]) setMatrix(mesh.current, seat, lifts.current[i])
      setExtras(seat, lifts.current[i])

      const settled = Math.abs(colour.r - goal.r) + Math.abs(colour.g - goal.g) + Math.abs(colour.b - goal.b) < 0.005 && Math.abs(lifts.current[i] - liftGoal) < 0.002 && Math.abs(glow.r - (glowGoal?.r ?? 0)) + Math.abs(glow.g - (glowGoal?.g ?? 0)) + Math.abs(glow.b - (glowGoal?.b ?? 0)) < 0.01
      if (settled) moving.current.delete(i)
    }
    upholstery.current.instanceColor.needsUpdate = true
    upholstery.current.geometry.attributes.aGlow.needsUpdate = true
    for (const mesh of [upholstery, trim, metal, cups]) mesh.current.instanceMatrix.needsUpdate = true
  })

  const hover = (index, event) => {
    if (hovered.current !== index) {
      if (hovered.current >= 0) moving.current.add(hovered.current)
      hovered.current = index
      if (index >= 0) moving.current.add(index)
    }
    const seat = seats[index]
    document.body.style.cursor = !seat ? '' : seat.status === 'available' ? 'pointer' : 'not-allowed'
    onSeatHover(seat, event?.nativeEvent)
  }

  return (
    <group>
      <instancedMesh ref={upholstery} args={[model.upholstery.geometry, model.upholstery.material, seats.length]} castShadow receiveShadow />
      <instancedMesh ref={trim} args={[model.trim.geometry, model.trim.material, seats.length]} castShadow receiveShadow />
      <instancedMesh ref={metal} args={[model.metal.geometry, model.metal.material, seats.length]} />
      <instancedMesh ref={outlines} visible={look === 'status'} args={[model.outline.geometry, silver, premium.length]} />
      {plates.map((p, i) => (
        <instancedMesh key={i} ref={(m) => (numberMeshes.current[i] = m)} args={[model.number.geometry, p.material, p.seats.length]} />
      ))}
      <instancedMesh ref={cups} args={[model.cupLight.geometry, rig.led.cup, seats.length]} />
      {/* Simple invisible boxes make pointer picking cheap. */}
      <instancedMesh
        ref={hit}
        args={[undefined, undefined, seats.length]}
        onPointerMove={(e) => { e.stopPropagation(); if (e.pointerType !== 'touch') hover(e.instanceId, e) }}
        onPointerOut={() => hover(-1)}
        onClick={(e) => {
          e.stopPropagation()
          if (e.delta <= 6) onSeatClick(seats[e.instanceId]) // ignore drags
        }}
      >
        <boxGeometry args={[0.64, 1.15, 0.6]} />
        <meshBasicMaterial visible={false} />
      </instancedMesh>
    </group>
  )
}

export default memo(SeatGrid)
