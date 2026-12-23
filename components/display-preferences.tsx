'use client'

import { useEffect, useRef } from 'react'

const storageKey = 'yantra-static-artwork'

export function DisplayPreferences() {
  const input = useRef<HTMLInputElement>(null)

  function apply(enabled: boolean) {
    document.documentElement.toggleAttribute('data-static-artwork', enabled)
    document.dispatchEvent(new Event('yantra-display-change'))
  }

  useEffect(() => {
    try {
      const enabled = localStorage.getItem(storageKey) === 'true'
      if (input.current) input.current.checked = enabled
      apply(enabled)
    } catch {
      // The preference still works for the current page when storage is unavailable.
    }
  }, [])

  return <details className="display-preferences">
    <summary>Display preferences</summary>
    <label><input type="checkbox" ref={input} onChange={event => {
      const enabled = event.currentTarget.checked
      apply(enabled)
      try { localStorage.setItem(storageKey, String(enabled)) } catch {}
    }} /> Use static artwork</label>
  </details>
}
