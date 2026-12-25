import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { HALL } from '../../data/seats.js'
import { SCREEN } from './Screen.jsx'

const FOV = 48
const EYE = 1.22 // seated eye level above the row's floor, in metres
const YAW = 1.25 // how far the head can turn each way, in radians
const PITCH = 0.42
const SECONDS = 2.2

// Each overview is [camera position, look-at target].
function viewFor(view, aspect) {
  const back = Math.max(1, 1.25 / aspect) // step further away on narrow screens
  const from = (target, offset, scale = back) => [target.map((t, i) => t + offset[i] * scale), target]
  const { type, seat } = view
  if (seat && type === 'inspect') {
    const [x, y, z] = seat.position
    return from([x, y + 0.7, z], [0.9, 0.9, -1.5], 1)
  }
  if (type === 'front') return from([0, 3, 3], [0, 2.5, 18])
  if (type === 'top') return from([0, 0, 9.5], [0, 27, 0.05])
  if (type === 'side') return from([0, 2, 9.5], [25, 7, 0])
  return from([0, 1.5, 9], [7.5, 10, 16])
}

// Where the sitter's eyes are, and the direction of the screen from there.
function seatPose(seat) {
  const [x, y, z] = seat.position
  const eye = new THREE.Vector3(x, y + EYE, z + 0.06)
  const d = new THREE.Vector3(0, SCREEN.y, SCREEN.z).sub(eye).normalize()
  return { eye, yaw: Math.atan2(d.x, -d.z), pitch: Math.asin(d.y) }
}

const lookFrom = (eye, yaw, pitch, out) =>
  out.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(6).add(eye)

// Wide enough to take in the neighbouring seats, also on a phone held upright.
const seatFov = (aspect) => THREE.MathUtils.clamp(2 * THREE.MathUtils.radToDeg(Math.atan(0.7 / aspect)), 55, 82)

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

// A point above the seats, so the camera arcs over them instead of through them.
const above = (p) => new THREE.Vector3(p.x, THREE.MathUtils.clamp(p.y + 3, 4.6, HALL.height - 0.8), p.z)

export default function CameraRig({ view, still }) {
  const controls = useRef()
  const glide = useRef(null) // easing between overviews
  const arc = useRef(null) // flight into, out of or between seats
  const seated = useRef(null) // { eye, yaw, pitch, dyaw, dpitch } while in a seat
  const overview = useRef(null) // where the camera was before sitting down
  const first = useRef(true)
  const { camera, size, gl } = useThree()
  const aspect = size.width / size.height
  const aspectRef = useRef(aspect)
  aspectRef.current = aspect

  const setFov = (fov) => {
    if (Math.abs(camera.fov - fov) < 0.01) return
    camera.fov = fov
    camera.updateProjectionMatrix()
  }

  useEffect(() => {
    const c = controls.current
    const sitting = view.type === 'pov' && view.seat
    const leaving = !sitting && (seated.current || arc.current)

    if (!sitting && !leaving) {
      const [position, target] = viewFor(view, aspectRef.current).map((v) => new THREE.Vector3(...v))
      if (first.current) {
        camera.position.copy(position)
        c.target.copy(target)
        c.update()
        first.current = false
      } else glide.current = { position, target }
      return
    }

    // where the camera is looking right now
    const lookingAt = seated.current || arc.current
      ? camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(6).add(camera.position)
      : c.target.clone()
    let to, target, fov, sit = null
    if (sitting) {
      if (!seated.current && !arc.current) {
        const goal = glide.current // mid-glide, remember where it was heading
        overview.current = { position: (goal?.position ?? camera.position).clone(), target: (goal?.target ?? c.target).clone() }
      }
      const pose = seatPose(view.seat)
      sit = { ...pose, dyaw: 0, dpitch: 0 }
      to = pose.eye
      target = lookFrom(pose.eye, pose.yaw, pose.pitch, new THREE.Vector3())
      fov = seatFov(aspectRef.current)
    } else {
      const next = view.type === 'return' && overview.current
        ? overview.current
        : (([position, t]) => ({ position: new THREE.Vector3(...position), target: new THREE.Vector3(...t) }))(viewFor(view, aspectRef.current))
      to = next.position.clone()
      target = next.target.clone()
      fov = FOV
    }
    const from = camera.position.clone()
    let c1 = seated.current ? above(from) : from.clone().lerp(to, 0.3)
    let c2 = sitting ? above(to) : from.clone().lerp(to, 0.7)
    let seconds = SECONDS
    if (sitting && (seated.current || arc.current?.sit)) {
      // Seat to seat. Along a row, slide across; between rows, hop over the seat backs.
      const distance = from.distanceTo(to)
      const sameRow = Math.abs(from.y - to.y) < 0.05 && Math.abs(from.z - to.z) < 0.05
      const top = Math.min(Math.max(from.y, to.y) + THREE.MathUtils.clamp(distance * 0.4, 1, 3), HALL.height - 0.8)
      c1 = sameRow ? from.clone().lerp(to, 0.33) : new THREE.Vector3(from.x, top, from.z)
      c2 = sameRow ? from.clone().lerp(to, 0.67) : new THREE.Vector3(to.x, top, to.z)
      seconds = THREE.MathUtils.clamp(0.7 + distance * 0.15, 0.8, SECONDS)
    }
    arc.current = {
      t: 0,
      sit,
      seconds,
      path: new THREE.CubicBezierCurve3(from, c1, c2, to.clone()),
      lookFrom: lookingAt,
      lookTo: target,
      fovFrom: camera.fov,
      fovTo: fov,
    }
    seated.current = null
    glide.current = null
  }, [view.type, view.seat, view.stamp, camera])

  // A resize only needs a new field of view while seated.
  useEffect(() => { if (seated.current) setFov(seatFov(aspect)) }, [aspect])

  // Drag to look around from the seat. The seat itself never moves.
  useEffect(() => {
    const el = gl.domElement
    let last = null
    const down = (e) => { if (seated.current) { last = [e.clientX, e.clientY]; el.setPointerCapture?.(e.pointerId) } }
    const move = (e) => {
      const s = seated.current
      if (!last || !s) return
      s.dyaw = THREE.MathUtils.clamp(s.dyaw - (e.clientX - last[0]) * 0.004, -YAW, YAW)
      s.dpitch = THREE.MathUtils.clamp(s.dpitch + (e.clientY - last[1]) * 0.003, -PITCH, PITCH)
      last = [e.clientX, e.clientY]
    }
    const up = () => { last = null }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [gl])

  const look = useRef(new THREE.Vector3())
  useFrame((_, rawDt) => {
    const c = controls.current
    const dt = Math.min(rawDt, 0.1)
    const a = arc.current
    const s = seated.current
    c.enabled = !a && !s
    if (a) {
      a.t = still ? 1 : Math.min(1, a.t + dt / a.seconds)
      const k = ease(a.t)
      a.path.getPoint(k, camera.position)
      camera.lookAt(look.current.lerpVectors(a.lookFrom, a.lookTo, ease(Math.min(1, a.t * 1.25))))
      setFov(THREE.MathUtils.lerp(a.fovFrom, a.fovTo, k))
      if (a.t === 1) {
        arc.current = null
        if (a.sit) seated.current = a.sit
        else {
          c.target.copy(a.lookTo)
          c.enabled = true
          c.update()
        }
      }
    } else if (s) {
      camera.position.copy(s.eye)
      camera.lookAt(lookFrom(s.eye, s.yaw + s.dyaw, s.pitch + s.dpitch, look.current))
    } else {
      const f = glide.current
      if (f) {
        const step = 1 - Math.exp(-5 * dt)
        camera.position.lerp(f.position, step)
        c.target.lerp(f.target, step)
        if (camera.position.distanceTo(f.position) < 0.03) glide.current = null
      } else {
        // keep panning inside the hall
        c.target.x = THREE.MathUtils.clamp(c.target.x, -HALL.halfWidth, HALL.halfWidth)
        c.target.y = THREE.MathUtils.clamp(c.target.y, 0, 8)
        c.target.z = THREE.MathUtils.clamp(c.target.z, HALL.front, HALL.back)
      }
      camera.position.y = Math.max(camera.position.y, 0.6)
      c.update()
    }
    // readable by tests
    const data = gl.domElement.dataset
    data.camera = camera.position.toArray().map((n) => n.toFixed(2)).join(',')
    data.mode = arc.current ? 'flying' : seated.current ? 'seated' : 'overview'
    if (seated.current) data.look = `${(seated.current.yaw + seated.current.dyaw).toFixed(3)},${(seated.current.pitch + seated.current.dpitch).toFixed(3)}`
  })

  // Reset camera: face the screen again.
  useEffect(() => {
    if (view.reset && seated.current) seated.current.dyaw = seated.current.dpitch = 0
  }, [view.reset])

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      minDistance={1.2}
      maxDistance={95}
      maxPolarAngle={Math.PI * 0.52}
      screenSpacePanning
      onStart={() => { glide.current = null }} // a drag takes over from a camera move
    />
  )
}
