'use client'

import { useEffect } from 'react'

export function EditorialMotion() {
  useEffect(() => {
    const heading = document.querySelector<HTMLElement>('[data-type-reveal]')
    if (!heading) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const headingLines = Array.from(heading.querySelectorAll<HTMLElement>('span'))
    // During the opening, its timeline brings the headline in.
    if (document.documentElement.hasAttribute('data-opening')) return
    if (preference.matches || !headingLines.length || window.scrollY > 32) return

    let cancelled = false
    let stop: (() => void) | undefined
    function disable() {
      if (preference.matches || document.documentElement.hasAttribute('data-static-artwork')) {
        cancelled = true
        stop?.()
      }
    }

    const frame = requestAnimationFrame(() => {
      disable()
      if (cancelled) return
      const started = performance.now()
      void import('gsap').then(({ default: gsap }) => {
        if (cancelled || performance.now() - started > 180 || window.scrollY > 32 || heading.getBoundingClientRect().top > innerHeight) return
        const context = gsap.context(() => {
          gsap.fromTo(headingLines,
            { clipPath: 'inset(-14% -6% 98% -6%)', y: 12 },
            { clipPath: 'inset(-14% -6% -20% -6%)', y: 0, duration: 0.7,
              stagger: 0.075, ease: 'power3.out', clearProps: 'clipPath,transform' })
        }, heading)
        stop = () => context.revert()
      })
    })
    preference.addEventListener('change', disable)
    document.addEventListener('yantra-display-change', disable)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      preference.removeEventListener('change', disable)
      document.removeEventListener('yantra-display-change', disable)
      stop?.()
    }
  }, [])

  return null
}
