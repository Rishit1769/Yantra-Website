import type { Metadata } from 'next'

// The live address. Canonical links, the sitemap and the social preview image
// need an absolute one, so they are published only when a build states it.
export const siteUrl = process.env.SITE_URL?.replace(/\/$/, '')

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return { title, description, alternates: siteUrl ? { canonical: path } : undefined }
}
