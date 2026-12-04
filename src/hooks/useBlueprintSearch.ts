'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { blueprintApi } from '@/lib/blueprint-api'
import type { ContentItem, ContentType } from '@/types/blueprint'

export function useBlueprintSearch() {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<ContentItem[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [hasSearched, setHasSearched] = useState(false)
    const debounceRef = useRef<NodeJS.Timeout | null>(null)

    const search = useCallback(async (q: string, type?: ContentType) => {
        if (q.trim().length < 2) {
            setResults([])
            setHasSearched(false)
            return
        }

        setLoading(true)
        setError(null)

        try {
            const res = await blueprintApi.search({ q: q.trim(), type, limit: 10 })
            setResults(res.data)
            setHasSearched(true)
        } catch (err) {
            setError((err as Error).message)
            setResults([])
        } finally {
            setLoading(false)
        }
    }, [])

    // Debounced search — waits 400ms after user stops typing
    const debouncedSearch = useCallback((q: string, type?: ContentType) => {
        if (debounceRef.current) clearTimeout(debounceRef.current)
        debounceRef.current = setTimeout(() => search(q, type), 400)
    }, [search])

    useEffect(() => {
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current)
        }
    }, [])

    const clearSearch = useCallback(() => {
        setQuery('')
        setResults([])
        setHasSearched(false)
        setError(null)
    }, [])

    return {
        query,
        setQuery,
        results,
        loading,
        error,
        hasSearched,
        debouncedSearch,
        clearSearch,
    }
}
