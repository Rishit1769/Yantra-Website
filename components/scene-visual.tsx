'use client'

import { useEffect, useRef } from 'react'
import type { SceneName } from './scenes/types'

const environments = {
  liquid: () => import('./scenes/liquid').then(module => module.createLiquid),
  particles: () => import('./scenes/particles').then(module => module.createParticles),
  engine: () => import('./scenes/engine').then(module => module.createEngine),
}

export function SceneVisual({ name }: { name: SceneName }) {
  const visual = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = visual.current
    if (!element) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let dispose: (() => void) | undefined
    let revision = 0

    function load() {
      const current = ++revision
      dispose?.()
      dispose = undefined
      if (!element) return
      delete element.dataset.scene
      // `data-scene` tells the opening that no live frame is coming.
      if (preference.matches || document.documentElement.hasAttribute('data-static-artwork')) {
        element.dataset.scene = 'static'
        return
      }
      void Promise.all([import('./scenes/renderer'), environments[name]()]).then(([renderer, create]) => {
        if (revision !== current) return
        dispose = renderer.mountScene(element, name, create)
        if (!dispose) element.dataset.scene = 'failed'
      }).catch(error => {
        element.dataset.scene = 'failed'
        if (process.env.NODE_ENV === 'development') console.warn('YANTRA artwork could not initialize', error)
      })
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      preference.addEventListener('change', load)
      document.addEventListener('yantra-display-change', load)
      load()
    }, { rootMargin: '160px' })
    observer.observe(element)

    return () => {
      revision++
      observer.disconnect()
      preference.removeEventListener('change', load)
      document.removeEventListener('yantra-display-change', load)
      dispose?.()
    }
  }, [name])

  return <div ref={visual} className={`scene-visual scene-${name}`} data-environment={name} aria-hidden="true">
    <div className="scene-poster" />
  </div>
}
