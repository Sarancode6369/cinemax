// Shared lighting state. LightRig updates it every frame and the rest of the
// scene reads it, so changing mode never re-renders React components.
import { createContext, useContext } from 'react'
import * as THREE from 'three'
import { MODES } from '../../data/lighting.js'

export const LED_COLOURS = {
  silver: '#c8ccd4', crimson: '#a3141b', red: '#f32f35', white: '#ffffff',
  step: '#e6e8ee', cup: '#d5d9e2', exit: '#ffffff',
}

export function createRig(mode) {
  const base = Object.fromEntries(Object.entries(LED_COLOURS).map(([k, c]) => [k, new THREE.Color(c)]))
  return {
    values: { ...MODES[mode] },
    screen: new THREE.Color('#d8d8d8'), // current picture colour
    screenTarget: new THREE.Color('#d8d8d8'),
    screenLevel: 1,
    base,
    led: Object.fromEntries(Object.entries(base).map(([k, c]) => [k, new THREE.MeshBasicMaterial({ color: c.clone() })])),
    uniforms: { uRim: { value: 0.2 }, uSelfLit: { value: 0.1 } },
  }
}

export const RigContext = createContext(null)
export const useRig = () => useContext(RigContext)
