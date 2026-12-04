import { Metadata } from 'next'
import BlueprintClient from '@/components/blueprint/BlueprintClient'
import type { ContentItem, PaginationMeta, Category, TagItem } from '@/types/blueprint'

export const metadata: Metadata = {
  title: 'The Blueprint | Aplict Solutions',
  description: 'Insights on software engineering, digital transformation, AI automation, and technology strategy from the team at Aplict Solutions.',
  openGraph: {
    title: 'The Blueprint — Aplict Solutions',
    description: 'Insights on software engineering, digital transformation, AI automation, and technology strategy from the team at Aplict Solutions.',
    url: 'https://aplictsolutions.com/blueprint',
    type: 'website',
  },
  alternates: {
    canonical: 'https://aplictsolutions.com/blueprint',
  },
}

// Ensure it's rendered dynamically if we want fresh data on revalidation
export const revalidate = 3600 // 1 hour

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

async function fetchData() {
  const fetchOpts: RequestInit = { next: { revalidate: 3600 } }

  try {
    const [featuredRes, contentRes, categoriesRes, tagsRes] = await Promise.all([
      fetch(`${API_URL}/api/content/featured`, fetchOpts).catch(() => null),
      fetch(`${API_URL}/api/content?page=1&limit=12&status=published&sortBy=publishedAt&sortOrder=desc`, fetchOpts).catch(() => null),
      fetch(`${API_URL}/api/categories`, fetchOpts).catch(() => null),
      fetch(`${API_URL}/api/tags`, fetchOpts).catch(() => null)
    ])

    const featuredJson = await (featuredRes?.ok ? featuredRes.json() : Promise.resolve({ data: [] }))
    const contentJson = await (contentRes?.ok ? contentRes.json() : Promise.resolve({ data: [], pagination: { total: 0, page: 1, limit: 12, totalPages: 1, hasNextPage: false, hasPrevPage: false } }))
    const categoriesJson = await (categoriesRes?.ok ? categoriesRes.json() : Promise.resolve({ data: [] }))
    const tagsJson = await (tagsRes?.ok ? tagsRes.json() : Promise.resolve({ data: [] }))

    return {
      featured: featuredJson.data as ContentItem[],
      content: contentJson.data as ContentItem[],
      pagination: contentJson.pagination as PaginationMeta,
      categories: categoriesJson.data as Category[],
      tags: tagsJson.data as TagItem[],
    }
  } catch (err) {
    console.error('Error fetching Blueprint data:', err)
    return {
      featured: [],
      content: [],
      pagination: { total: 0, page: 1, limit: 12, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      categories: [],
      tags: []
    }
  }
}

export default async function BlueprintPage() {
  const { featured, content, pagination, categories, tags } = await fetchData()

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "The Blueprint",
    "description": "Insights on software engineering, digital transformation, AI automation, and technology strategy from the team at Aplict Solutions.",
    "url": "https://aplictsolutions.com/blueprint",
    "publisher": {
      "@type": "Organization",
      "name": "Aplict Solutions",
      "url": "https://aplictsolutions.com"
    }
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BlueprintClient
        initialFeatured={featured}
        initialContent={content}
        initialPagination={pagination}
        categories={categories}
        tags={tags}
      />
    </>
  )
}
