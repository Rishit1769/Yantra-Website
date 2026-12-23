'use client'

import dynamic from 'next/dynamic'
import { Component, useEffect, useRef, useState, type ReactNode } from 'react'

const PrismCanvas = dynamic(() => import('./scenes/prism'), { ssr: false })

class PrismFallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function PrismVisual({ laneCount }: { laneCount: number }) {
  const host = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    const node = host.current
    if (!node) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let failed = false

    function update() {
      const enabled = !failed && !preference.matches &&
        !document.documentElement.hasAttribute('data-static-artwork')
      const active = enabled && visible && !document.hidden
      if (!enabled) setLoaded(false)
      else if (active) setLoaded(true)
      setRunning(active)
    }

    function contextLost() {
      failed = true
      update()
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(node)
    node.addEventListener('webglcontextlost', contextLost, true)
    preference.addEventListener('change', update)
    document.addEventListener('yantra-display-change', update)
    document.addEventListener('visibilitychange', update)

    return () => {
      observer.disconnect()
      node.removeEventListener('webglcontextlost', contextLost, true)
      preference.removeEventListener('change', update)
      document.removeEventListener('yantra-display-change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return <div className="prism-live" aria-hidden="true" ref={host}>
    <PrismFallback>
      {loaded && <PrismCanvas host={host} running={running} laneCount={laneCount} />}
    </PrismFallback>
  </div>
}
