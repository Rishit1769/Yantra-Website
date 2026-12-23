'use client'

import { useEffect, useRef, useState } from 'react'
import { lifecycle } from './product-content'

export function Execution() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const canResume = !playing && step > 0 && step < lifecycle.length - 1
  const stage = lifecycle[step]
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      setStep(step + 1)
      if (step + 1 === lifecycle.length - 1) setPlaying(false)
    }, 1450)
    const view = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false)
    })
    const visibility = () => { if (document.hidden) setPlaying(false) }
    document.addEventListener('visibilitychange', visibility)
    if (root.current) view.observe(root.current)
    return () => {
      window.clearTimeout(timer)
      view.disconnect()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [playing, step])

  return <div className="execution" ref={root}>
    <div className="trace-bar"><span>Calculator run <span className="trace-kind">/ Example</span></span><button type="button" onClick={() => {
      if (playing) setPlaying(false)
      else { if (!canResume) setStep(0); setPlaying(true) }
    }}>{playing ? 'Pause' : canResume ? 'Resume run' : 'Play run'} <span aria-hidden="true">{playing ? 'Ⅱ' : '▷'}</span></button></div>
    <div className="execution-steps" role="group" aria-label="Execution stages">
      {lifecycle.map(({ name }, index) => <button type="button" key={name} aria-pressed={step === index} onClick={() => { setPlaying(false); setStep(index) }}><small aria-hidden="true">0{index + 1}</small>{name}</button>)}
    </div>
    <div className="trace-content" aria-live={playing ? 'off' : 'polite'}>
      <h3>{stage.label}</h3>
      <p>{stage.description}</p>
      <p className="trace-note">Illustrative output, not a command</p>
      <pre tabIndex={0} aria-label="Illustrative execution trace" data-output><code>{stage.trace}</code></pre>
    </div>
  </div>
}
