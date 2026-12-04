export type ContentType = 'blog' | 'case-study' | 'article' | 'research'
export type ContentStatus = 'draft' | 'review' | 'scheduled' | 'published' | 'archived'
export type TwitterCard = 'summary' | 'summary_large_image'
export type StructuredDataType = 'Article' | 'FAQPage' | 'HowTo' | 'None'

export interface ContentSEO {
    metaTitle?: string
    metaDescription?: string
    canonicalUrl?: string
    ogTitle?: string
    ogDescription?: string
    ogImage?: string
    twitterCard?: TwitterCard
    focusKeyword?: string
    keywords?: string[]
    noIndex?: boolean
    noFollow?: boolean
    structuredDataType?: StructuredDataType
}

export interface ContentAuthor {
    name: string
    avatar?: string
    bio?: string
    linkedIn?: string
}

export interface CoverImage {
    url: string
    alt: string
    width?: number
    height?: number
}

export interface CaseStudyData {
    client?: {
        name: string
        industry: string
        logo?: string
    }
    challenge?: string
    solution?: string
    results?: Array<{ metric: string; value: string }>
    testimonial?: {
        quote: string
        author: string
        role: string
    }
}

export interface ArticleData {
    externalLinks?: Array<{ label: string; href: string }>
    sponsored?: boolean
}

export interface ResearchData {
    abstract?: string
    methodology?: string
    findings?: string[]
    citations?: Array<{ text: string; url: string }>
    downloadPdf?: string
    collaborators?: string[]
}

export interface ContentItem {
    _id: string
    slug: string
    type: ContentType
    status: ContentStatus
    title: string
    excerpt: string
    body?: TiptapContent        // only present on single content fetch
    coverImage?: CoverImage
    author: ContentAuthor
    tags: string[]
    category?: string
    publishedAt?: string
    scheduledAt?: string
    seo?: ContentSEO            // only present on single content fetch
    series?: string
    relatedPosts?: string[]
    caseStudy?: CaseStudyData
    article?: ArticleData
    research?: ResearchData
    views: number
    featured: boolean
    featuredOrder?: number
    readingTime: number         // virtual from backend
    createdAt: string
    updatedAt: string
}

// Tiptap JSON structure
export interface TiptapContent {
    type: 'doc'
    content: TiptapNode[]
}

export interface TiptapNode {
    type: string
    attrs?: Record<string, unknown>
    content?: TiptapNode[]
    marks?: Array<{ type: string; attrs?: Record<string, unknown> }>
    text?: string
}

export interface PaginationMeta {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
}

export interface PaginatedContentResponse {
    success: boolean
    data: ContentItem[]
    pagination: PaginationMeta
}

export interface SingleContentResponse {
    success: boolean
    data: ContentItem
}

export interface FeaturedContentResponse {
    success: boolean
    data: ContentItem[]
}

export interface Category {
    _id: string
    name: string
    slug: string
    description?: string
    color?: string
    icon?: string
    contentCount: number
    isActive: boolean
}

export interface CategoriesResponse {
    success: boolean
    data: Category[]
}

export interface TagItem {
    tag: string
    count: number
}

export interface TagsResponse {
    success: boolean
    data: TagItem[]
}

export interface SearchResponse {
    success: boolean
    query: string
    data: ContentItem[]
    pagination: PaginationMeta
}

export interface ContentListParams {
    page?: number
    limit?: number
    type?: ContentType
    tag?: string
    category?: string
    featured?: boolean
    search?: string
    sortBy?: 'publishedAt' | 'views' | 'createdAt' | 'featuredOrder'
    sortOrder?: 'asc' | 'desc'
}

export interface SearchParams {
    q: string
    type?: ContentType
    category?: string
    tag?: string
    page?: number
    limit?: number
}
