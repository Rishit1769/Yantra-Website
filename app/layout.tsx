import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'
import { siteUrl } from '../components/metadata'

const title = 'यंत्र (YANTRA) · Intelligence in Motion'
const description = 'यंत्र (YANTRA) is a model-agnostic agent harness.'
const preview = siteUrl ? [{ url: '/brand/social.png', width: 1200, height: 630, alt: 'यंत्र (YANTRA)' }] : undefined

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: { default: title, template: '%s · यंत्र (YANTRA)' },
  description,
  applicationName: 'YANTRA',
  keywords: ['YANTRA', 'यंत्र', 'agent harness'],
  openGraph: { siteName: 'यंत्र (YANTRA)', title, description, type: 'website', images: preview },
  twitter: { card: preview ? 'summary_large_image' : 'summary', title, description, images: preview },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head>
      <body>{children}</body>
    </html>
  )
}
