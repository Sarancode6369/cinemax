import * as THREE from 'three'

export function canvasTexture(width, height, draw, repeat) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(...repeat)
  }
  return texture
}

// Fine grain used for fabric and carpet.
export const grain = (base, spread, repeat, size = 128) =>
  canvasTexture(size, size, (ctx, w, h) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, w, h)
    let n = 7
    for (let i = 0; i < w * h * 0.5; i++) {
      n = (n * 16807) % 2147483647
      const light = n % 2 ? 255 : 0
      ctx.fillStyle = `rgba(${light},${light},${light},${spread})`
      ctx.fillRect(n % w, (n >> 8) % h, 1, 2)
    }
  }, repeat)

export const label = (text, color, background, width = 256, height = 96) =>
  canvasTexture(width, height, (ctx, w, h) => {
    if (background) {
      ctx.fillStyle = background
      ctx.fillRect(0, 0, w, h)
    }
    ctx.fillStyle = color
    ctx.font = `800 ${h * 0.7}px "Figtree Variable", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, w / 2, h / 2 + 3)
  })
