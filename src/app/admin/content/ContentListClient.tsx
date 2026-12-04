'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { StarIcon as StarOutline } from '@heroicons/react/24/outline'
import { StarIcon as StarSolid } from '@heroicons/react/24/solid'
import { adminApi } from '@/lib/admin-api'
import type { ContentItem, ContentStatus, ContentType, PaginationMeta } from '@/types/blueprint'
import {
    CONTENT_STATUSES,
    CONTENT_TYPES,
    EmptyState,
    ErrorBanner,
    Skeleton,
    TypeBadge,
    formatDate,
    statusClasses,
    toMessage,
} from '@/components/admin/ui'

const TYPE_TABS: Array<{ value: ContentType | ''; label: string }> = [{ value: '', label: 'All' }, ...CONTENT_TYPES]

export default function ContentListClient() {
    const [items, setItems] = useState<ContentItem[]>([])
    const [pagination, setPagination] = useState<PaginationMeta | null>(null)
    const [page, setPage] = useState(1)
    const [type, setType] = useState<ContentType | ''>('')
    const [status, setStatus] = useState<ContentStatus | ''>('')
    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [selected, setSelected] = useState<string[]>([])
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const latest = useRef(0)

    useEffect(() => {
        const t = setTimeout(() => {
            setSearch(searchInput.trim())
            setPage(1)
        }, 350)
        return () => clearTimeout(t)
    }, [searchInput])

    const load = useCallback(async () => {
        // Ignore responses that arrive after a newer request was started
        const requestId = ++latest.current
        setLoading(true)
        try {
            const res = await adminApi.content.list({ page, limit: 20, type, status, search })
            if (requestId !== latest.current) return
            // The current page can empty out after archiving
            if (res.data.length === 0 && page > 1) {
                setPage(Math.max(1, res.pagination.totalPages))
                return
            }
            setItems(res.data)
            setPagination(res.pagination)
            setSelected([])
        } catch (e) {
            if (requestId === latest.current) setError(toMessage(e))
        } finally {
            if (requestId === latest.current) setLoading(false)
        }
    }, [page, type, status, search])

    useEffect(() => { load() }, [load])

    const run = async (action: () => Promise<unknown>) => {
        setError('')
        setBusy(true)
        try {
            await action()
        } catch (e) {
            setError(toMessage(e))
        }
        await load()
        setBusy(false)
    }

    const changeStatus = (item: ContentItem, next: ContentStatus) => {
        if (next === 'scheduled') {
            setError('Open the item in the editor to choose a publish date.')
            return
        }
        run(() => adminApi.content.updateStatus(item._id, next))
    }

    const archive = (item: ContentItem) => {
        if (window.confirm(`Archive "${item.title}"? It will be removed from the public site.`)) {
            run(() => adminApi.content.delete(item._id))
        }
    }

    const bulkArchive = () => {
        if (window.confirm(`Archive ${selected.length} selected item(s)?`)) {
            run(() => adminApi.content.bulkDelete(selected))
        }
    }

    const allSelected = items.length > 0 && selected.length === items.length
    const filtered = Boolean(type || status || search)

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <input
                    type="search"
                    aria-label="Search content"
                    placeholder="Search by whole words…"
                    className="input max-w-sm px-4 py-2 text-sm"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                />
                <select
                    aria-label="Filter by status"
                    className="input w-auto px-4 py-2 text-sm capitalize"
                    value={status}
                    onChange={(e) => { setStatus(e.target.value as ContentStatus | ''); setPage(1) }}
                >
                    <option value="">All statuses</option>
                    {CONTENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <Link href="/admin/content/new" className="btn btn-primary ml-auto px-4 py-2 text-sm">+ New Content</Link>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
                {TYPE_TABS.map((t) => (
                    <button
                        key={t.label}
                        type="button"
                        aria-pressed={type === t.value}
                        onClick={() => { setType(t.value); setPage(1) }}
                        className={`btn btn-outline px-4 py-2 text-sm ${type === t.value ? 'bg-sea-teal/20 text-sea-teal' : ''}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            <ErrorBanner message={error} onRetry={() => { setError(''); load() }} />

            {selected.length > 0 && (
                <div className="glass flex items-center justify-between rounded-xl px-4 py-3 text-sm">
                    <span>{selected.length} selected</span>
                    <button type="button" disabled={busy} onClick={bulkArchive} className="btn btn-outline px-4 py-2 text-sm text-destructive disabled:opacity-50">
                        Archive selected
                    </button>
                </div>
            )}

            <div className="soft-card p-4">
                {loading && items.length === 0 ? (
                    <div className="space-y-3">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} />)}</div>
                ) : items.length === 0 ? (
                    <EmptyState
                        text={filtered ? 'Nothing matches these filters.' : 'No content yet.'}
                        href={filtered ? undefined : '/admin/content/new'}
                        cta="Create content"
                    />
                ) : (
                    <div className={`overflow-x-auto transition-all duration-200 ${loading || busy ? 'pointer-events-none opacity-60' : ''}`}>
                        <table className="w-full min-w-[56rem] border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-border text-left">
                                    <th className="px-3 py-3">
                                        <input
                                            type="checkbox"
                                            aria-label="Select all"
                                            checked={allSelected}
                                            onChange={() => setSelected(allSelected ? [] : items.map((i) => i._id))}
                                        />
                                    </th>
                                    {['Title', 'Type', 'Status', 'Featured ★', 'Views', 'Updated', 'Actions'].map((h) => (
                                        <th key={h} className="label px-3 py-3">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item) => (
                                    <tr key={item._id} className="border-b border-border transition-all duration-200 hover:bg-lapis-blue/20">
                                        <td className="px-3 py-3">
                                            <input
                                                type="checkbox"
                                                aria-label={`Select ${item.title}`}
                                                checked={selected.includes(item._id)}
                                                onChange={() => setSelected((prev) => prev.includes(item._id) ? prev.filter((id) => id !== item._id) : [...prev, item._id])}
                                            />
                                        </td>
                                        <td className="max-w-xs truncate px-3 py-3 font-medium">
                                            <Link href={`/admin/content/${item._id}/edit`} className="hover:text-sea-teal">{item.title}</Link>
                                        </td>
                                        <td className="px-3 py-3"><TypeBadge type={item.type} /></td>
                                        <td className="px-3 py-3">
                                            <select
                                                aria-label={`Status of ${item.title}`}
                                                value={item.status}
                                                onChange={(e) => changeStatus(item, e.target.value as ContentStatus)}
                                                className={`cursor-pointer rounded-full border-0 px-3 py-1 text-xs font-bold capitalize ${statusClasses(item.status)}`}
                                            >
                                                {CONTENT_STATUSES.map((s) => <option key={s} value={s} className="bg-pearl-black text-foreground">{s}</option>)}
                                            </select>
                                        </td>
                                        <td className="px-3 py-3">
                                            <button
                                                type="button"
                                                aria-pressed={item.featured}
                                                aria-label={item.featured ? `Unfeature ${item.title}` : `Feature ${item.title}`}
                                                onClick={() => run(() => adminApi.content.toggleFeatured(item._id, !item.featured))}
                                                className="transition-all duration-200 hover:scale-110"
                                            >
                                                {item.featured
                                                    ? <StarSolid className="h-5 w-5 text-aqua-green" />
                                                    : <StarOutline className="h-5 w-5 text-muted-foreground" />}
                                            </button>
                                        </td>
                                        <td className="px-3 py-3">{(item.views ?? 0).toLocaleString()}</td>
                                        <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">{formatDate(item.updatedAt)}</td>
                                        <td className="whitespace-nowrap px-3 py-3">
                                            <Link href={`/admin/content/${item._id}/edit`} className="mr-3 text-dodger-blue hover:underline">Edit</Link>
                                            {item.status !== 'archived' && (
                                                <button type="button" onClick={() => archive(item)} className="text-destructive hover:underline">Archive</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {pagination && pagination.total > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
                    <span>Page {pagination.page} of {Math.max(1, pagination.totalPages)} · {pagination.total} items</span>
                    <div className="flex gap-2">
                        <button type="button" disabled={!pagination.hasPrevPage || loading} onClick={() => setPage((p) => p - 1)} className="btn btn-outline px-4 py-2 text-sm disabled:opacity-40">Previous</button>
                        <button type="button" disabled={!pagination.hasNextPage || loading} onClick={() => setPage((p) => p + 1)} className="btn btn-outline px-4 py-2 text-sm disabled:opacity-40">Next</button>
                    </div>
                </div>
            )}
        </div>
    )
}
