// Admin API client for The Blueprint CMS.
// The access token lives only in this module (never in web storage or cookies);
// the refresh token is an httpOnly cookie managed by the backend.
import type {
    CaseStudyData,
    Category,
    ContentItem,
    ContentSEO,
    ContentStatus,
    ContentType,
    CoverImage,
    PaginationMeta,
    TiptapContent,
} from '@/types/blueprint'

// NEXT_PUBLIC_API_URL is the server origin (the public site appends /api itself).
// A trailing /api is tolerated so either form works.
const ORIGIN = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000')
    .replace(/\/+$/, '')
    .replace(/\/api$/, '')
export const API_BASE = `${ORIGIN}/api`

let accessToken: string | null = null
export const setAccessToken = (t: string | null) => { accessToken = t }
export const getAccessToken = () => accessToken

let onSessionExpired: (() => void) | null = null
export const setSessionExpiredHandler = (fn: (() => void) | null) => { onSessionExpired = fn }

export class ApiError extends Error {
    constructor(message: string, public status: number) {
        super(message)
        this.name = 'ApiError'
    }
}

// The backend rotates the refresh token on every use, so concurrent refreshes
// would invalidate each other. All callers share one in-flight request.
let refreshInFlight: Promise<boolean> | null = null

function attemptTokenRefresh(): Promise<boolean> {
    refreshInFlight ??= (async () => {
        try {
            const r = await fetch(`${API_BASE}/auth/refresh`, { method: 'POST', credentials: 'include' })
            if (r.ok) {
                const d = await r.json()
                setAccessToken(d.accessToken)
                return true
            }
        } catch {
            // Network failure: treated as not refreshed
        }
        return false
    })().finally(() => { refreshInFlight = null })
    return refreshInFlight
}

async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
    const send = () => {
        const headers = new Headers(options.headers)
        if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
        return fetch(url, { ...options, credentials: 'include', headers })
    }
    const res = await send()
    if (res.status !== 401 || !accessToken) return res
    if (await attemptTokenRefresh()) return send()
    setAccessToken(null)
    onSessionExpired?.()
    return res
}

interface ErrorBody {
    message?: string
    errors?: { formErrors?: string[]; fieldErrors?: Record<string, string[]> }
}

function errorMessage(body: ErrorBody | null, status: number): string {
    if (body?.message) return body.message
    // Zod validation failures (422) arrive as a flattened error object
    const fields = Object.values(body?.errors?.fieldErrors ?? {}).flat()
    const all = [...(body?.errors?.formErrors ?? []), ...fields]
    if (all.length) return `Validation failed: ${Array.from(new Set(all)).join('; ')}`
    return `Request failed (HTTP ${status})`
}

async function parse<T>(res: Response): Promise<T> {
    const body = res.status === 204 ? null : await res.json().catch(() => null)
    if (!res.ok) throw new ApiError(errorMessage(body, res.status), res.status)
    return body as T
}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    let res: Response
    try {
        res = await authFetch(`${API_BASE}${path}`, {
            method,
            cache: 'no-store',
            ...(body !== undefined
                ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
                : {}),
        })
    } catch {
        throw new ApiError(`Cannot reach the API at ${API_BASE}. Check that the backend is running and allows this origin.`, 0)
    }
    return parse<T>(res)
}

function query(params: object): string {
    const q = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.set(k, String(v))
    })
    return `?${q.toString()}`
}

// List endpoints return raw documents (`_id`), single-document endpoints return `id`.
type RawDoc<T> = T & { id?: string; _id?: string }
const withId = <T>(doc: RawDoc<T>): T & { _id: string } => ({ ...doc, _id: (doc._id ?? doc.id) as string })

export interface AdminUser {
    id: string
    role: 'super-admin' | 'editor' | 'viewer'
    name?: string
    email?: string
}

export interface DashboardStats {
    content: {
        totalPublished: number
        totalDrafts: number
        totalInReview: number
        totalScheduled: number
        byType: Array<{ type: ContentType; count: number; views: number }>
    }
    engagement: { totalViews: number }
    media: { totalFiles: number; storageUsedMB: number }
}

export interface MonthlyActivity { month: string; count: number; views: number }

export interface AdminContentParams {
    page?: number
    limit?: number
    status?: ContentStatus | ''
    type?: ContentType | ''
    search?: string
    sortBy?: 'publishedAt' | 'views' | 'createdAt' | 'featuredOrder'
    sortOrder?: 'asc' | 'desc'
}

export interface ContentPayload {
    title?: string
    slug?: string
    excerpt?: string
    body?: TiptapContent
    type?: ContentType
    status?: ContentStatus
    scheduledAt?: string
    seo?: ContentSEO
    category?: string
    tags?: string[]
    featured?: boolean
    coverImage?: CoverImage
    author?: { name: string }
    caseStudy?: CaseStudyData
}

export interface MediaItem {
    _id: string
    url: string
    filename: string
    altText: string
    mimeType: string
    bytes: number
    createdAt: string
}

export interface CategoryPayload {
    name: string
    description?: string
    color?: string
}

interface Data<T> { data: T }
interface Page<T> { data: T[]; pagination: PaginationMeta }

type ContentDoc = RawDoc<ContentItem>

const singleContent = async (path: string, method: string, body: unknown): Promise<ContentItem> =>
    withId((await request<Data<ContentDoc>>(path, method, body)).data)

function sendUpload(form: FormData, onProgress?: (percent: number) => void): Promise<{ status: number; body: ErrorBody | null }> {
    // XMLHttpRequest because fetch cannot report upload progress
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', `${API_BASE}/media/upload`)
        xhr.withCredentials = true
        if (accessToken) xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`)
        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100))
        }
        xhr.onload = () => {
            let body: ErrorBody | null = null
            try { body = JSON.parse(xhr.responseText) } catch { /* non-JSON response */ }
            resolve({ status: xhr.status, body })
        }
        xhr.onerror = () => reject(new ApiError('Upload failed: network error', 0))
        xhr.send(form)
    })
}

export const adminApi = {
    auth: {
        login: async (email: string, password: string): Promise<AdminUser> => {
            setAccessToken(null)
            const d = await request<{ accessToken: string; user: AdminUser }>('/auth/login', 'POST', {
                email: email.trim(),
                password,
            })
            setAccessToken(d.accessToken)
            return d.user
        },
        logout: async (): Promise<void> => {
            try {
                await request('/auth/logout', 'POST')
            } finally {
                setAccessToken(null)
            }
        },
        me: async (): Promise<AdminUser> => {
            const { user } = await request<{ user: { userId: string; role: AdminUser['role']; name: string; email: string } }>('/auth/me')
            return { id: user.userId, role: user.role, name: user.name, email: user.email }
        },
        refresh: attemptTokenRefresh,
    },

    analytics: {
        overview: async () => (await request<Data<DashboardStats>>('/analytics/dashboard')).data,
        trending: async (period: '7d' | '30d' | '90d' | 'all' = 'all', limit = 10) =>
            (await request<Data<ContentDoc[]>>(`/analytics/top-content${query({ period, limit })}`)).data.map((d) => withId(d)),
        activity: async () => (await request<Data<MonthlyActivity[]>>('/analytics/content-growth')).data,
    },

    content: {
        // The backend does not apply query defaults, so paging and sort are always sent
        list: async (params: AdminContentParams = {}) => {
            const res = await request<Page<ContentDoc>>(`/content/admin/list${query({
                page: 1,
                limit: 20,
                sortBy: 'createdAt',
                sortOrder: 'desc',
                ...params,
                search: params.search?.trim(),
            })}`)
            return { data: res.data.map((d) => withId(d)), pagination: res.pagination }
        },
        // Returns the full document, including the body, for any status
        getById: async (id: string): Promise<ContentItem> =>
            withId((await request<Data<ContentDoc>>(`/content/admin/${encodeURIComponent(id)}`)).data),
        create: (payload: ContentPayload) => singleContent('/content', 'POST', payload),
        update: (id: string, payload: ContentPayload) => singleContent(`/content/${encodeURIComponent(id)}`, 'PUT', payload),
        // DELETE archives the item (soft delete)
        delete: async (id: string): Promise<void> => {
            await request(`/content/${encodeURIComponent(id)}`, 'DELETE')
        },
        updateStatus: (id: string, status: ContentStatus) =>
            singleContent(`/content/${encodeURIComponent(id)}/status`, 'PATCH', { status }),
        toggleFeatured: (id: string, featured: boolean) =>
            singleContent(`/content/${encodeURIComponent(id)}/feature`, 'PATCH', { featured }),
        // No bulk route exists; archive one at a time and report partial failure
        bulkDelete: async (ids: string[]): Promise<void> => {
            let failed = 0
            let reason = ''
            for (const id of ids) {
                try {
                    await adminApi.content.delete(id)
                } catch (e) {
                    failed += 1
                    reason = e instanceof Error ? e.message : ''
                }
            }
            if (failed) throw new ApiError(`${failed} of ${ids.length} items could not be archived. ${reason}`, 0)
        },
    },

    media: {
        list: async (page = 1, limit = 20) => {
            const res = await request<Page<RawDoc<MediaItem>>>(`/media${query({ page, limit })}`)
            return { data: res.data.map((d) => withId(d)), pagination: res.pagination }
        },
        upload: async (file: File, folder?: string, onProgress?: (percent: number) => void): Promise<void> => {
            const base = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
            const form = new FormData()
            // The backend requires altText (3 to 200 characters) and reads the file from `image`
            form.append('altText', (base.length >= 3 ? base : `Image ${base}`.trim()).slice(0, 200))
            if (folder?.trim()) form.append('folder', folder.trim())
            form.append('image', file)

            let res = await sendUpload(form, onProgress)
            if (res.status === 401 && (await attemptTokenRefresh())) res = await sendUpload(form, onProgress)
            if (res.status === 401) {
                setAccessToken(null)
                onSessionExpired?.()
            }
            if (res.status < 200 || res.status >= 300) {
                throw new ApiError(errorMessage(res.body, res.status), res.status)
            }
        },
        delete: async (id: string): Promise<void> => {
            await request(`/media/${encodeURIComponent(id)}`, 'DELETE')
        },
    },

    categories: {
        list: async () => (await request<Data<RawDoc<Category>[]>>('/categories')).data.map((d) => withId(d)),
        create: async (payload: CategoryPayload) => {
            await request('/categories', 'POST', payload)
        },
        update: async (id: string, payload: CategoryPayload) => {
            await request(`/categories/${encodeURIComponent(id)}`, 'PUT', payload)
        },
        // Deactivates the category (soft delete)
        delete: async (id: string) => {
            await request(`/categories/${encodeURIComponent(id)}`, 'DELETE')
        },
        syncCounts: async () => {
            await request('/categories/sync-counts', 'PATCH')
        },
    },
}
