import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ContentPageClient from '../../../components/blueprint/ContentPageClient'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

interface PageProps {
    params: Promise<{
        slug: string
    }>
}

export const revalidate = 86400 // 24 hours

export async function generateStaticParams() {
    try {
        const res = await fetch(`${API_URL}/api/seo/sitemap`)
        const data = await res.json()
        if (!data?.data) return []
        return data.data
            .filter((item: any) => item.slug && item.type)
            .map((item: any) => ({ slug: item.slug }))
    } catch (err) {
        console.error('generateStaticParams error:', err)
        return []
    }
}

async function getContent(slug: string) {
    try {
        const res = await fetch(`${API_URL}/api/content/${slug}`, {
            next: { revalidate: 86400 }
        })
        if (!res.ok) return null
        const data = await res.json()
        return data.data
    } catch (err) {
        return null
    }
}

async function getRelatedContent(type: string) {
    try {
        const res = await fetch(`${API_URL}/api/content?type=${type}&limit=4&status=published`, {
            next: { revalidate: 86400 }
        })
        if (!res.ok) return []
        const data = await res.json()
        return data.data
    } catch {
        return []
    }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const resolvedParams = await params
    const content = await getContent(resolvedParams.slug)
    if (!content) return {}

    const seo = content.seo || {}
    const title = seo.metaTitle || `${content.title} | The Blueprint`
    const description = seo.metaDescription || content.excerpt

    return {
        title,
        description,
        keywords: seo.keywords?.join(', '),
        alternates: {
            canonical: seo.canonicalUrl || `https://aplictsolutions.com/blueprint/${content.slug}`
        },
        openGraph: {
            title: seo.ogTitle || title,
            description: seo.ogDescription || description,
            url: `https://aplictsolutions.com/blueprint/${content.slug}`,
            type: 'article',
            publishedTime: content.publishedAt,
            authors: [content.author.name],
            images: seo.ogImage ? [{ url: seo.ogImage }] : content.coverImage ? [{ url: content.coverImage.url }] : []
        },
        twitter: {
            card: seo.twitterCard || 'summary_large_image',
            title: seo.ogTitle || title,
            description: seo.ogDescription || description,
        },
        robots: {
            index: !seo.noIndex,
            follow: !seo.noFollow
        }
    }
}

export default async function ContentPage({ params }: PageProps) {
    const resolvedParams = await params
    const content = await getContent(resolvedParams.slug)

    if (!content) {
        notFound()
    }

    const relatedContent = await getRelatedContent(content.type)

    // Generate JSON-LD
    const jsonLd: any = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": content.title,
        "description": content.excerpt,
        "author": {
            "@type": "Person",
            "name": content.author.name
        },
        "publisher": {
            "@type": "Organization",
            "name": "Aplict Solutions",
            "url": "https://aplictsolutions.com"
        },
        "datePublished": content.publishedAt,
        "dateModified": content.updatedAt,
        "url": `https://aplictsolutions.com/blueprint/${content.slug}`,
        "image": content.coverImage?.url || "",
        "keywords": content.tags?.join(', ') || ""
    }

    if (content.type === 'case-study' && content.caseStudy?.results) {
        jsonLd.about = {
            "@type": "ItemList",
            "name": "Results",
            "itemListElement": content.caseStudy.results.map((r: any, i: number) => ({
                "@type": "ListItem",
                "position": i + 1,
                "name": r.metric,
                "description": r.value
            }))
        }
    }

    if (content.type === 'research' && content.research) {
        jsonLd["@type"] = "ScholarlyArticle"
        if (content.research.abstract) {
            jsonLd.abstract = content.research.abstract
        }
    }

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <ContentPageClient content={content} relatedContent={relatedContent} />
        </>
    )
}
