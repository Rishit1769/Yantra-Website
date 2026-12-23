import type { MetadataRoute } from 'next'
import { siteUrl } from '../components/metadata'

export const dynamic = 'force-static'

const paths = ['/', '/product/', '/developers/', '/documentation/']

export default function sitemap(): MetadataRoute.Sitemap {
  return siteUrl ? paths.map(path => ({ url: siteUrl + path })) : []
}
