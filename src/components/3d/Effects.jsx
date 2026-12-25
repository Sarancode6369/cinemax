// Bloom: only surfaces brighter than the threshold (LEDs, lamps) glow.
import { memo, useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { useRig } from './rig.js'

function Effects({ low }) {
  const rig = useRig()
  const { gl, scene, camera, size, viewport } = useThree()

  const { composer, bloom, output } = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: low ? 0 : 2 })
    const c = new EffectComposer(gl, target)
    const b = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.4, 0.35, 0.92)
    const o = new OutputPass()
    c.addPass(new RenderPass(scene, camera))
    c.addPass(b)
    c.addPass(o)
    return { composer: c, bloom: b, output: o }
  }, [gl, scene, camera, low])

  useEffect(() => {
    composer.setPixelRatio(viewport.dpr)
    composer.setSize(size.width, size.height)
    if (low) bloom.setSize((size.width * viewport.dpr) / 2, (size.height * viewport.dpr) / 2)
  }, [composer, bloom, size, viewport.dpr, low])

  useEffect(() => () => { bloom.dispose(); output.dispose(); composer.dispose() }, [composer, bloom, output])

  useFrame((_, dt) => {
    bloom.strength = rig.values.bloom
    composer.render(dt)
  }, 1)
  return null
}

export default memo(Effects)
