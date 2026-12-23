import type { NextConfig } from 'next'

const config: NextConfig = {
  pageExtensions: process.env.NODE_ENV === 'development' ? ['preview.tsx', 'tsx', 'ts'] : ['tsx', 'ts'],
  devIndicators: false,
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
}

export default config
