'use client'

import type { ReactNode } from 'react'

export function MobileNavigation({ children }: { children: ReactNode }) {
  return <details className="mobile-nav"
    onKeyDown={event => {
      if (event.key !== 'Escape' || !event.currentTarget.open) return
      event.preventDefault()
      event.currentTarget.open = false
      event.currentTarget.querySelector('summary')?.focus()
    }}
    onClick={event => {
      if (event.target instanceof Element && event.target.closest('nav a')) event.currentTarget.open = false
    }}>
    <summary aria-label="Navigation menu">
      <span className="menu-glyph" aria-hidden="true"><i /><i /></span>
    </summary>
    <nav aria-label="Primary">{children}</nav>
  </details>
}
