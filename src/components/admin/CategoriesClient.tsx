'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { adminApi } from '@/lib/admin-api'
import type { Category } from '@/types/blueprint'
import { EmptyState, ErrorBanner, Skeleton, slugify, toMessage } from './ui'

const DEFAULT_COLOR = '#1D9689'
const EMPTY = { name: '', description: '', color: DEFAULT_COLOR }

export default function CategoriesClient() {
    const [categories, setCategories] = useState<Category[] | null>(null)
    const [form, setForm] = useState(EMPTY)
    const [editing, setEditing] = useState<Category | null>(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    const load = useCallback(async () => {
        try {
            setCategories(await adminApi.categories.list())
        } catch (e) {
            setError(toMessage(e))
        }
    }, [])

    useEffect(() => { load() }, [load])

    const reset = () => {
        setEditing(null)
        setForm(EMPTY)
    }

    const edit = (category: Category) => {
        setEditing(category)
        setForm({
            name: category.name,
            description: category.description ?? '',
            color: /^#[0-9a-f]{6}$/i.test(category.color ?? '') ? category.color! : DEFAULT_COLOR,
        })
    }

    const run = async (action: () => Promise<unknown>) => {
        setError('')
        setBusy(true)
        try {
            await action()
            await load()
            return true
        } catch (e) {
            setError(toMessage(e))
            return false
        } finally {
            setBusy(false)
        }
    }

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        const payload = { name: form.name.trim(), description: form.description.trim(), color: form.color }
        if (payload.name.length < 2) {
            setError('Name needs at least 2 characters.')
            return
        }
        const ok = await run(() => editing
            ? adminApi.categories.update(editing._id, payload)
            : adminApi.categories.create(payload))
        if (ok) reset()
    }

    const remove = async (category: Category) => {
        if (!window.confirm(`Deactivate "${category.name}"? It disappears from lists, and its name cannot be reused.`)) return
        const ok = await run(() => adminApi.categories.delete(category._id))
        if (ok && editing?._id === category._id) reset()
    }

    return (
        <div className="space-y-4">
            <ErrorBanner message={error} onRetry={() => { setError(''); load() }} />

            <div className="grid gap-6 lg:grid-cols-2">
                <section className="soft-card p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-heading text-xl font-bold">Categories</h2>
                        <button type="button" disabled={busy} onClick={() => run(adminApi.categories.syncCounts)} className="btn btn-outline px-4 py-2 text-sm disabled:opacity-50">Sync counts</button>
                    </div>
                    {!categories ? (
                        <div className="mt-4 space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} />)}</div>
                    ) : categories.length === 0 ? (
                        <EmptyState text="No categories yet. Create one with the form." />
                    ) : (
                        <ul className="mt-4">
                            {categories.map((c) => (
                                <li key={c._id} className="flex items-center gap-3 border-b border-border py-3 transition-all duration-200 hover:bg-lapis-blue/20">
                                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: c.color || DEFAULT_COLOR }} />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium">{c.name}</p>
                                        <p className="truncate text-xs text-muted-foreground">/{c.slug}</p>
                                    </div>
                                    <span title="Published items" className="inline-flex rounded-full bg-lapis-blue/60 px-3 py-1 text-xs font-bold">{c.contentCount ?? 0}</span>
                                    <button type="button" onClick={() => edit(c)} className="text-sm text-dodger-blue hover:underline">Edit</button>
                                    <button type="button" disabled={busy} onClick={() => remove(c)} className="text-sm text-destructive hover:underline">Delete</button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <form onSubmit={submit} className="soft-card space-y-4 self-start p-6">
                    <h2 className="font-heading text-xl font-bold">{editing ? `Edit ${editing.name}` : 'New category'}</h2>
                    <label className="block space-y-2">
                        <span className="label">Name</span>
                        <input required minLength={2} maxLength={80} className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </label>
                    <p className="text-xs text-muted-foreground">Slug: /{slugify(form.name) || '…'} (set by the server)</p>
                    <label className="block space-y-2">
                        <span className="label">Description</span>
                        <textarea rows={3} maxLength={300} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                    </label>
                    <label className="flex items-center gap-3">
                        <span className="label">Color</span>
                        <input type="color" className="h-10 w-16 cursor-pointer rounded bg-transparent" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
                    </label>
                    <div className="flex gap-2">
                        <button type="submit" disabled={busy} className="btn btn-primary px-4 py-2 text-sm disabled:opacity-60">{editing ? 'Save changes' : 'Create category'}</button>
                        {editing && <button type="button" onClick={reset} className="btn btn-outline px-4 py-2 text-sm">Cancel</button>}
                    </div>
                </form>
            </div>
        </div>
    )
}
