import type { Object3D } from 'three'

export const sceneNames = ['liquid', 'particles', 'engine'] as const
export type SceneName = typeof sceneNames[number]

export interface Frame {
  time: number
  scroll: number
  x: number
  y: number
  compact: boolean
  quality: number
  aspect: number
}

export interface Environment {
  object: Object3D
  distance: number
  cameraProgress?: (scroll: number) => number
  stageAt?: (scroll: number) => number
  update: (frame: Frame) => void
}
