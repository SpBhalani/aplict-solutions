'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowUpTrayIcon, DocumentIcon } from '@heroicons/react/24/outline'
import { adminApi, type MediaItem } from '@/lib/admin-api'
import type { PaginationMeta } from '@/types/blueprint'
import { EmptyState, ErrorBanner, Skeleton, formatDate, toMessage } from './ui'

// Mirrors the backend upload rules
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_BYTES = 5 * 1024 * 1024

interface Upload { key: string; name: string; progress: number; error?: string }

const formatSize = (bytes: number) =>
    bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

const rejectReason = (file: File) => {
    if (!ALLOWED.includes(file.type)) return 'Only JPEG, PNG, WebP and GIF images are allowed'
    if (file.size > MAX_BYTES) return 'File is larger than 5 MB'
    return ''
}

export default function MediaLibraryClient() {
    const [items, setItems] = useState<MediaItem[]>([])
    const [pagination, setPagination] = useState<PaginationMeta | null>(null)
    const [page, setPage] = useState(1)
    const [selected, setSelected] = useState<string[]>([])
    const [uploads, setUploads] = useState<Upload[]>([])
    const [folder, setFolder] = useState('')
    const [dragging, setDragging] = useState(false)
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')
    const input = useRef<HTMLInputElement>(null)

    const load = useCallback(async () => {
        setLoading(true)
        try {
            const res = await adminApi.media.list(page, 20)
            if (res.data.length === 0 && page > 1) {
                setPage(Math.max(1, res.pagination.totalPages))
                return
            }
            setItems(res.data)
            setPagination(res.pagination)
            setSelected([])
        } catch (e) {
            setError(toMessage(e))
        } finally {
            setLoading(false)
        }
    }, [page])

    useEffect(() => { load() }, [load])

    const patchUpload = (key: string, patch: Partial<Upload>) =>
        setUploads((prev) => prev.map((u) => (u.key === key ? { ...u, ...patch } : u)))

    const upload = async (files: File[]) => {
        const queue = files.map((file, i) => ({ file, key: `${Date.now()}-${i}`, error: rejectReason(file) }))
        // Keep earlier failures visible
        setUploads((prev) => [
            ...prev.filter((u) => u.error),
            ...queue.map((q) => ({ key: q.key, name: q.file.name, progress: 0, error: q.error || undefined })),
        ])
        for (const { file, key, error: reason } of queue) {
            if (reason) continue
            try {
                await adminApi.media.upload(file, folder, (progress) => patchUpload(key, { progress }))
                setUploads((prev) => prev.filter((u) => u.key !== key))
            } catch (e) {
                patchUpload(key, { error: toMessage(e) })
            }
        }
        if (page === 1) await load()
        else setPage(1)
    }

    const remove = async (ids: string[]) => {
        if (!window.confirm(`Permanently delete ${ids.length} file(s)? This cannot be undone, and any content using them will show a broken image.`)) return
        setError('')
        setBusy(true)
        let failed = 0
        let reason = ''
        for (const id of ids) {
            try {
                await adminApi.media.delete(id)
            } catch (e) {
                failed += 1
                reason = toMessage(e)
            }
        }
        if (failed) setError(`${failed} of ${ids.length} files could not be deleted. ${reason}`)
        await load()
        setBusy(false)
    }

    const copyUrl = async (url: string) => {
        try {
            await navigator.clipboard.writeText(url)
            setNotice('URL copied.')
        } catch {
            window.prompt('Copy the URL', url)
        }
    }

    return (
        <div className="space-y-4">
            <button
                type="button"
                onClick={() => input.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault()
                    setDragging(false)
                    upload(Array.from(e.dataTransfer.files))
                }}
                className={`flex w-full flex-col items-center gap-2 rounded-[2rem] border-2 border-dashed px-6 py-10 transition-all duration-200 ${dragging ? 'border-sea-teal bg-sea-teal/20' : 'border-border hover:bg-lapis-blue/20'}`}
            >
                <ArrowUpTrayIcon className="h-8 w-8 text-primary" />
                <span className="font-bold">Drop images here or click to upload</span>
                <span className="text-xs text-muted-foreground">JPEG, PNG, WebP or GIF, up to 5 MB each</span>
            </button>
            <input
                ref={input}
                type="file"
                accept={ALLOWED.join(',')}
                multiple
                hidden
                onChange={(e) => {
                    upload(Array.from(e.target.files ?? []))
                    e.target.value = ''
                }}
            />
            <input aria-label="Upload folder" placeholder="Folder (optional, default blueprint/media)" className="input max-w-sm px-4 py-2 text-sm" value={folder} onChange={(e) => setFolder(e.target.value)} />

            {uploads.length > 0 && (
                <ul className="glass space-y-3 rounded-xl p-4 text-sm">
                    {uploads.map((u) => (
                        <li key={u.key}>
                            <div className="flex justify-between gap-3">
                                <span className="truncate">{u.name}</span>
                                {u.error
                                    ? <button type="button" className="shrink-0 text-muted-foreground hover:text-foreground" onClick={() => setUploads((prev) => prev.filter((x) => x.key !== u.key))}>Dismiss</button>
                                    : <span>{u.progress}%</span>}
                            </div>
                            {u.error ? (
                                <p className="text-destructive">{u.error}</p>
                            ) : (
                                <div className="mt-1 h-1.5 rounded-full bg-lapis-blue/60">
                                    <div className="h-full rounded-full bg-primary transition-all duration-200" style={{ width: `${u.progress}%` }} />
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            <ErrorBanner message={error} onRetry={() => { setError(''); load() }} />
            {notice && <p role="status" className="text-sm text-aqua-green">{notice}</p>}

            {selected.length > 0 && (
                <div className="glass flex items-center justify-between rounded-xl px-4 py-3 text-sm">
                    <span>{selected.length} selected</span>
                    <button type="button" disabled={busy} onClick={() => remove(selected)} className="btn btn-outline px-4 py-2 text-sm text-destructive disabled:opacity-50">Delete selected</button>
                </div>
            )}

            {loading && items.length === 0 ? (
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Skeleton key={i} className="aspect-square" />)}
                </div>
            ) : items.length === 0 ? (
                <EmptyState text="No media yet. Upload your first image above." />
            ) : (
                <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {items.map((item) => (
                        <li key={item._id} className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-card">
                            {item.mimeType?.startsWith('image/') ? (
                                <Image src={item.url} alt={item.altText || item.filename} fill unoptimized className="object-cover" sizes="(min-width: 1024px) 25vw, 50vw" />
                            ) : (
                                <DocumentIcon className="m-auto h-full w-12 text-muted-foreground" />
                            )}
                            {/* Always visible on touch screens, revealed on hover or focus otherwise */}
                            <div className="absolute inset-x-0 bottom-0 space-y-2 bg-pearl-black/90 p-3 text-xs transition-all duration-200 lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
                                <p className="truncate font-bold">{item.filename}</p>
                                <p className="text-muted-foreground">{formatSize(item.bytes)} · {formatDate(item.createdAt)}</p>
                                <div className="flex gap-3">
                                    <button type="button" onClick={() => copyUrl(item.url)} className="text-dodger-blue hover:underline">Copy URL</button>
                                    <button type="button" disabled={busy} onClick={() => remove([item._id])} className="text-destructive hover:underline">Delete</button>
                                </div>
                            </div>
                            <input
                                type="checkbox"
                                aria-label={`Select ${item.filename}`}
                                className="absolute left-3 top-3 h-4 w-4"
                                checked={selected.includes(item._id)}
                                onChange={() => setSelected((prev) => prev.includes(item._id) ? prev.filter((x) => x !== item._id) : [...prev, item._id])}
                            />
                        </li>
                    ))}
                </ul>
            )}

            {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Page {pagination.page} of {pagination.totalPages}</span>
                    <div className="flex gap-2">
                        <button type="button" disabled={!pagination.hasPrevPage} onClick={() => setPage((p) => p - 1)} className="btn btn-outline px-4 py-2 text-sm disabled:opacity-40">Previous</button>
                        <button type="button" disabled={!pagination.hasNextPage} onClick={() => setPage((p) => p + 1)} className="btn btn-outline px-4 py-2 text-sm disabled:opacity-40">Next</button>
                    </div>
                </div>
            )}
        </div>
    )
}
