import { use } from 'react'
import * as THREE from 'three'
import { PLACEHOLDER } from '../store/movies.js'

const cache = new Map()

// Like useTexture, but a broken or blocked URL gives the placeholder instead of crashing.
function load(url) {
  if (!cache.has(url)) {
    const loader = new THREE.TextureLoader()
    const get = (src) => loader.loadAsync(src).then((t) => Object.assign(t, { colorSpace: THREE.SRGBColorSpace }))
    cache.set(url, get(url || PLACEHOLDER).catch(() => get(PLACEHOLDER)))
  }
  return cache.get(url)
}

export const useSafeTexture = (url) => use(load(url))
