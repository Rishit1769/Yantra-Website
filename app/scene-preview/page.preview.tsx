import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { Preview } from './preview'

export default function ScenePreview() {
  if (process.env.NODE_ENV !== 'development') notFound()
  return <Suspense><Preview /></Suspense>
}
