'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { blueprintApi } from '@/lib/blueprint-api'
import type {
    ContentItem,
    ContentListParams,
    PaginationMeta,
    Category,
    TagItem,
} from '@/types/blueprint'

// ── Hook: useContentList ──────────────────────────────────
// Used for the interactive filter panel on Blueprint page

export function useContentList(initialParams: ContentListParams = {}) {
    const [items, setItems] = useState<ContentItem[]>([])
    const [pagination, setPagination] = useState<PaginationMeta | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [params, setParams] = useState<ContentListParams>(initialParams)
    const abortRef = useRef<AbortController | null>(null)

    const fetch = useCallback(async (fetchParams: ContentListParams) => {
        // Cancel previous in-flight request
        abortRef.current?.abort()
        abortRef.current = new AbortController()

        setLoading(true)
        setError(null)

        try {
            const res = await blueprintApi.getContent(fetchParams)
            setItems(res.data)
            setPagination(res.pagination)
        } catch (err) {
            if ((err as Error).name !== 'AbortError') {
                setError((err as Error).message)
            }
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetch(params)
    }, [params, fetch])

    const updateParams = useCallback((newParams: Partial<ContentListParams>) => {
        setParams(prev => ({ ...prev, ...newParams, page: 1 }))
    }, [])

    const loadMore = useCallback(() => {
        if (pagination?.hasNextPage) {
            setParams(prev => ({ ...prev, page: (prev.page || 1) + 1 }))
        }
    }, [pagination])

    return { items, pagination, loading, error, params, updateParams, loadMore }
}

// ── Hook: useCategories ───────────────────────────────────

export function useCategories() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        blueprintApi.getCategories()
            .then(res => setCategories(res.data))
            .catch(() => setCategories([]))
            .finally(() => setLoading(false))
    }, [])

    return { categories, loading }
}

// ── Hook: useTags ─────────────────────────────────────────

export function useTags() {
    const [tags, setTags] = useState<TagItem[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        blueprintApi.getTags()
            .then(res => setTags(res.data))
            .catch(() => setTags([]))
            .finally(() => setLoading(false))
    }, [])

    return { tags, loading }
}
