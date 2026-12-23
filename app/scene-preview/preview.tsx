'use client'

import { useSearchParams } from 'next/navigation'
import { SceneVisual } from '../../components/scene-visual'
import './preview.css'

export function Preview() {
  const name = useSearchParams().get('scene')
  if (name !== 'liquid' && name !== 'particles' && name !== 'engine') return null
  return <main className="scene-preview" data-scene-track>
    <div><SceneVisual name={name} /></div>
  </main>
}
