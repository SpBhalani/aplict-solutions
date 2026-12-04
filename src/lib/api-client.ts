const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

interface FetchOptions extends RequestInit {
    params?: Record<string, string | number | boolean | undefined>
}

// Build URL with query params, skip undefined values
function buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(`${BASE_URL}${path}`)
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                url.searchParams.set(key, String(value))
            }
        })
    }
    return url.toString()
}

// Core fetch function
async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
    const { params, ...fetchOptions } = options
    const url = buildUrl(path, params)

    const response = await fetch(url, {
        headers: {
            'Content-Type': 'application/json',
            ...fetchOptions.headers,
        },
        ...fetchOptions,
    })

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(error.message || `HTTP ${response.status}`)
    }

    return response.json()
}

export const apiClient = {
    get: <T>(path: string, params?: Record<string, string | number | boolean | undefined>, options?: RequestInit) =>
        apiFetch<T>(path, { ...options, params, method: 'GET' }),

    post: <T>(path: string, body: unknown, options?: RequestInit) =>
        apiFetch<T>(path, {
            ...options,
            method: 'POST',
            body: JSON.stringify(body),
        }),
}
