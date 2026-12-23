'use client'

import { useEffect, useRef, useState } from 'react'
import { BrandName } from '../brand/brand'
import { glyphHeight, glyphPath, glyphWidth } from './glyph'
import { coverScale } from './cover'

// Shown only when the inline script in ./script.tsx has set html[data-opening].
// The longest wait for the hero, shortened on slow connections so that it ends
// about ten seconds after navigation started.
const readinessLimit = 6000
const latestReveal = 10000
// Not a stand-in for readiness: a fast load still shows the glyph long enough
// to be read, counted from the start of navigation.
const minimumHold = 600

const hidden = { clipPath: 'inset(-14% -6% 98% -6%)', y: 12 }
const shown = { clipPath: 'inset(-14% -6% -20% -6%)', y: 0 }

/** Settles once the hero has drawn a frame, or has told us that it never will. */
function heroReady(signal: AbortSignal) {
  const hero = document.querySelector<HTMLElement>('.scene-liquid')
  if (!hero) return Promise.resolve()
  return new Promise<void>(resolve => {
    const observer = new MutationObserver(check)
    function done() { observer.disconnect(); resolve() }
    function check() {
      // Two frames after the first draw, so the compiled frame is on screen.
      if (hero!.dataset.webgl === 'ready') requestAnimationFrame(() => requestAnimationFrame(done))
      else if (hero!.dataset.scene) {
        const poster = new Image()
        poster.src = '/posters/liquid-poster.jpg'
        void poster.decode().catch(() => {}).then(done)
      }
    }
    observer.observe(hero, { attributes: true, attributeFilter: ['data-webgl', 'data-scene'] })
    signal.addEventListener('abort', done)
    check()
  })
}

export function OpeningOverlay() {
  const [finished, setFinished] = useState(false)
  const overlay = useRef<HTMLDivElement>(null)
  const glyph = useRef<SVGSVGElement>(null)
  const hole = useRef<SVGPathElement>(null)
  const tint = useRef<SVGPathElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const release = window.yantraOpeningRelease
    const layer = overlay.current
    if (!root.hasAttribute('data-opening') || !release || !layer) {
      const frame = requestAnimationFrame(() => setFinished(true))
      return () => cancelAnimationFrame(frame)
    }
    // This component owns the deadline from here.
    window.clearTimeout(window.yantraOpeningWatchdog)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const abort = new AbortController()
    let timer = 0
    let cap = 0
    let revert: (() => void) | undefined

    function finish() {
      abort.abort()
      window.clearTimeout(timer)
      window.clearTimeout(cap)
      release!()
      setFinished(true)
    }

    // A tab opened in the background waits until it is looked at.
    const visible = new Promise<void>(resolve => {
      function check() { if (!document.hidden) resolve() }
      document.addEventListener('visibilitychange', check, { signal: abort.signal })
      check()
    })
    const deadline = visible.then(() => new Promise<void>(resolve => {
      const limit = Math.min(readinessLimit, Math.max(1000, latestReveal - performance.now()))
      timer = window.setTimeout(resolve, limit)
      // Covers the animation library itself stalling.
      cap = window.setTimeout(finish, limit + 2000)
    }))
    const prepared = Promise.all([
      document.fonts.load('530 1em Inter').then(() => document.fonts.ready),
      reduced ? Promise.resolve() : heroReady(abort.signal),
    ])

    const seen = visible.then(() => new Promise<void>(resolve => {
      window.setTimeout(resolve, reduced ? 0 : Math.max(0, minimumHold - performance.now()))
    }))
    const ready = visible.then(() => Promise.race([prepared, deadline])).catch(() => {})

    void Promise.all([import('gsap'), ready, seen]).then(([{ default: gsap }]) => {
      if (abort.signal.aborted) return
      window.clearTimeout(timer)
      window.clearTimeout(cap)
      if (reduced) {
        const fade = gsap.to(layer, { opacity: 0, duration: .25, ease: 'none', onComplete: finish })
        revert = () => fade.kill()
        return
      }
      const lines = Array.from(document.querySelectorAll<HTMLElement>('[data-type-reveal] span'))
      const view = layer.getBoundingClientRect()
      const from = glyph.current!.getBoundingClientRect()
      const startScale = from.width / glyphWidth
      const cover = coverScale(glyphPath, glyphWidth, glyphHeight, view.width, view.height)
      const startX = from.left - view.left + cover.x * startScale
      const startY = from.top - view.top + cover.y * startScale
      const growth = Math.log(cover.scale / startScale)
      const state = { progress: 0 }
      // A pure zoom about one fixed point: the anchor inside the ink drifts to
      // the centre in step with the scale.
      function draw() {
        const scale = startScale * Math.exp(growth * state.progress)
        const travel = (scale - startScale) / (cover.scale - startScale)
        const x = startX + (view.width / 2 - startX) * travel - cover.x * scale
        const y = startY + (view.height / 2 - startY) * travel - cover.y * scale
        const transform = `translate(${x} ${y}) scale(${scale})`
        hole.current!.setAttribute('transform', transform)
        tint.current!.setAttribute('transform', transform)
      }
      draw()
      gsap.set(lines, hidden)
      layer.dataset.phase = 'reveal'

      const timeline = gsap.timeline()
        // The white turns to a veil over the live page, which keeps the letter
        // legible against the dark hero until it has grown.
        .to(tint.current, { opacity: .24, duration: .18, ease: 'power1.inOut' })
        .to(tint.current, { opacity: 0, duration: .5, ease: 'sine.in' }, .18)
        .to(state, { progress: 1, duration: 1.2, ease: 'power2.inOut', onUpdate: draw, onComplete: finish }, .18)
        // The headline rises while the opening is still growing around it.
        .to(lines, { ...shown, duration: .85, stagger: .09, ease: 'power3.out', clearProps: 'clipPath,transform' }, .72)
      revert = () => { timeline.kill(); gsap.set(lines, { clearProps: 'clipPath,transform' }) }
      // Measurements go stale if the window changes mid-reveal.
      window.addEventListener('resize', () => { timeline.progress(1) }, { signal: abort.signal, once: true })
    }).catch(finish)

    window.addEventListener('pageshow', event => { if (event.persisted) finish() }, { signal: abort.signal })

    return () => {
      // After a finished reveal the headline is still rising; leave it to end.
      if (root.hasAttribute('data-opening')) revert?.()
      abort.abort()
      window.clearTimeout(timer)
      window.clearTimeout(cap)
    }
  }, [])

  if (finished) return null

  return <div className="opening" ref={overlay}>
    <p className="visually-hidden" role="status">Loading <BrandName /></p>
    <svg className="opening-mask" width="100%" height="100%" aria-hidden="true">
      <mask id="opening-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
        <rect width="100%" height="100%" fill="#fff" />
        <path ref={hole} d={glyphPath} fill="#000" />
      </mask>
      <rect width="100%" height="100%" fill="#000" mask="url(#opening-reveal)" />
      <path ref={tint} className="opening-tint" d={glyphPath} fill="#f5f5f7" />
    </svg>
    <svg ref={glyph} className="opening-glyph" viewBox={`0 0 ${glyphWidth} ${glyphHeight}`} aria-hidden="true">
      <path d={glyphPath} fill="#f5f5f7" />
    </svg>
  </div>
}
