import { apiClient } from './api-client'
import type {
    PaginatedContentResponse,
    FeaturedContentResponse,
    SingleContentResponse,
    CategoriesResponse,
    TagsResponse,
    SearchResponse,
    ContentListParams,
    SearchParams,
} from '@/types/blueprint'

export const blueprintApi = {

    // Get paginated content list (public — always published)
    getContent: (params: ContentListParams = {}) =>
        apiClient.get<PaginatedContentResponse>('/api/content', {
            ...params,
            status: 'published',
        } as Record<string, string | number | boolean | undefined>),

    // Get featured content (up to 6 items)
    getFeatured: () =>
        apiClient.get<FeaturedContentResponse>('/api/content/featured'),

    // Get single content by slug
    getBySlug: (slug: string) =>
        apiClient.get<SingleContentResponse>(`/api/content/${slug}`),

    // Get all categories
    getCategories: () =>
        apiClient.get<CategoriesResponse>('/api/categories'),

    // Get all tags with counts
    getTags: () =>
        apiClient.get<TagsResponse>('/api/tags'),

    // Search content
    search: (params: SearchParams) =>
        apiClient.get<SearchResponse>('/api/search', params as unknown as Record<string, string | number | boolean | undefined>),

    // Track view (fire and forget — never throws)
    trackView: async (slug: string): Promise<void> => {
        try {
            await apiClient.post('/api/analytics/track-view', { slug })
        } catch {
            // Silently fail — never break the reading experience
        }
    },
}
