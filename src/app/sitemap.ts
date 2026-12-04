import { MetadataRoute } from 'next'

const BASE_URL = 'https://aplictsolutions.com'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/blueprint`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/solutions`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/capabilities`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/about-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/contact-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/career`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms-of-service`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]

  // Dynamic content pages from backend
  let contentPages: MetadataRoute.Sitemap = []
  try {
    const res = await fetch(`${API_URL}/api/seo/sitemap`, {
      next: { revalidate: 3600 }
    })

    if (res.ok) {
      const data = await res.json()
      contentPages = data.data
        .filter((item: any) => item.slug && item.url && !item.url.startsWith('/') === false)
        .map((item: any) => ({
          url: `${BASE_URL}/blueprint/${item.slug}`,
          lastModified: new Date(item.lastModified),
          changeFrequency: item.changeFrequency || 'weekly' as const,
          priority: item.priority || 0.7,
        }))
    }
  } catch (err) {
    console.error('Failed to generate dynamic sitemap:', err)
  }

  return [...staticPages, ...contentPages]
}
