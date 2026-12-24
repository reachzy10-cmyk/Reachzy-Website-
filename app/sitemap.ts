import type { MetadataRoute } from 'next'

const siteUrl = 'https://ima.imprio.org'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: 'weekly', priority: 1 },
    { url: siteUrl + '/for-brands', changeFrequency: 'monthly', priority: 0.8 },
    { url: siteUrl + '/for-creators', changeFrequency: 'monthly', priority: 0.8 },
  ]
}
