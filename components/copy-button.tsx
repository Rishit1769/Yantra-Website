'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

type State = 'idle' | 'copied' | 'failed'

/** Copies `text` exactly. `target` is the id of the element that shows it, selected if copying fails. */
export function CopyButton({ text, target, name, label }: { text: string; target: string; name: string; label?: string }) {
  // False while server rendering: without JavaScript there is no control to offer.
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false)
  const [state, setState] = useState<State>('idle')
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    window.clearTimeout(timer.current)
    setState('idle')
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
      timer.current = window.setTimeout(() => setState('idle'), 2000)
    } catch {
      const node = document.getElementById(target)
      if (node) window.getSelection()?.selectAllChildren(node)
      setState('failed')
    }
  }

  if (!ready) return null

  return <span className="copy-control" data-state={state}>
    <button type="button" className={label ? 'copy-button' : 'copy-button icon-only'} onClick={copy} aria-label={`${label ?? 'Copy'}: ${name}`}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" aria-hidden="true">
        {state === 'copied' ? <path d="m3 8.5 3.25 3.25L13 4.5" /> : <path d="M5.5 5.5h8v8h-8zM3 10.5h-.5v-8h8V3" />}
      </svg>
      {label && <span aria-hidden="true">{state === 'copied' ? 'Copied' : label}</span>}
    </button>
    <span role="status" className="copy-status">
      {state === 'copied' && <span className="visually-hidden">Copied to clipboard.</span>}
      {state === 'failed' && 'Copy failed. The text is selected, so copy it manually.'}
    </span>
  </span>
}
