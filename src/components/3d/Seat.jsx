// The reusable seat model. All 300 seats share these geometries and materials
// and are drawn with three InstancedMesh objects (see SeatGrid).
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { grain } from './textures.js'

const place = (geometry, [x, y, z], rotateX = 0) => {
  const g = geometry.index ? geometry.toNonIndexed() : geometry
  g.rotateX(rotateX)
  g.translate(x, y, z)
  return g
}


// Wrap a cushion's sides towards the sitter.
function curved(geometry, depth) {
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - depth * (p.getX(i) / 0.27) ** 2)
  geometry.computeVertexNormals()
  return geometry
}

// `low` trades corner smoothness for speed on phones.
export function createSeatModel(low = false) {
  // Only the velvet needs soft corners; small dark parts can be simpler.
  const soft = (w, h, d, radius) => new RoundedBoxGeometry(w, h, d, low ? 1 : 2, radius)
  const box = (w, h, d, radius) => new RoundedBoxGeometry(w, h, d, 1, radius)
  const upholstery = mergeGeometries([
    place(curved(soft(0.52, 0.62, 0.13, 0.06), 0.05), [0, 0.82, 0.24], 0.12),
    place(curved(soft(0.4, 0.2, 0.15, 0.07), 0.035), [0, 1.17, 0.29], 0.12), // headrest
    place(soft(0.5, 0.15, 0.5, 0.06), [0, 0.45, -0.02]), // cushion
  ])

  const arms = [-0.295, 0.295].flatMap((x) => [
    place(box(0.085, 0.07, 0.5, 0.03), [x, 0.66, 0]),
    place(box(0.06, 0.3, 0.36, 0.02), [x, 0.47, 0.06]),
  ])
  const trim = mergeGeometries([
    ...arms,
    place(box(0.5, 0.1, 0.46, 0.03), [0, 0.34, 0]), // seat shell
    place(new THREE.CylinderGeometry(0.055, 0.045, 0.1, 10), [0.295, 0.65, -0.3]), // cup holder
  ])

  const metal = mergeGeometries([
    ...[-0.295, 0.295].map((x) => place(box(0.02, 0.012, 0.44, 0.005), [x, 0.699, 0.02])), // armrest inlay
    place(new THREE.TorusGeometry(0.055, 0.01, 4, 12), [0.295, 0.702, -0.3], Math.PI / 2),
    place(new THREE.CylinderGeometry(0.045, 0.045, 0.3, 8), [0, 0.16, 0.05]),
    place(box(0.34, 0.035, 0.34, 0.01), [0, 0.018, 0.05]),
  ])

  const cupLight = place(new THREE.TorusGeometry(0.04, 0.008, 3, 12), [0.295, 0.71, -0.3], Math.PI / 2)

  // Silver piping around the backrest marks the Premium rows.
  const rail = (w, h, x, y) => place(new THREE.BoxGeometry(w, h, 0.02), [x, y - 0.82, 0], 0)
  const outline = place(mergeGeometries([rail(0.54, 0.022, 0, 1.135), rail(0.022, 0.6, -0.262, 0.83), rail(0.022, 0.6, 0.262, 0.83)]), [0, 0.82, 0.325], 0.12)

  // Seat number on the back of the backrest, facing the audience camera.
  const number = place(new THREE.PlaneGeometry(0.3, 0.17), [0, 0.86, 0.335], 0.12)

  const fabric = grain('#c8c8c8', 0.16, [3, 3])
  return {
    cupLight: { geometry: cupLight },
    outline: { geometry: outline },
    number: { geometry: number },
    upholstery: {
      geometry: upholstery,
      material: new THREE.MeshPhysicalMaterial({ map: fabric, bumpMap: fabric, bumpScale: 0.6, roughness: 0.82, sheen: 0.5, sheenRoughness: 0.5, sheenColor: '#6b6b6b' }),
    },
    trim: { geometry: trim, material: new THREE.MeshStandardMaterial({ color: '#161616', roughness: 0.4, metalness: 0.3 }) },
    metal: { geometry: metal, material: new THREE.MeshStandardMaterial({ color: '#c9ccd4', roughness: 0.25, metalness: 1 }) },
  }
}
