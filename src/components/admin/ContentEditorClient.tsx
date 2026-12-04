'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { adminApi, type ContentPayload } from '@/lib/admin-api'
import type { CaseStudyData, Category, ContentItem, ContentStatus, ContentType, TiptapContent } from '@/types/blueprint'
import RichTextEditor from './RichTextEditor'
import { useAdmin } from './AdminProvider'
import { CONTENT_STATUSES, CONTENT_TYPES, ErrorBanner, Skeleton, slugify, toMessage } from './ui'

const EMPTY_FORM = {
    title: '',
    slug: '',
    excerpt: '',
    authorName: '',
    type: 'blog' as ContentType,
    status: 'draft' as ContentStatus,
    scheduledAt: '',
    category: '',
    tags: '',
    featured: false,
    metaTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    coverUrl: '',
    coverAlt: '',
    clientName: '',
    clientIndustry: '',
    clientLogo: '',
    challenge: '',
    solution: '',
    quote: '',
    quoteAuthor: '',
    quoteRole: '',
}

type Form = typeof EMPTY_FORM
type Metric = { metric: string; value: string }

const isHttpUrl = (value: string) => {
    try {
        return ['http:', 'https:'].includes(new URL(value).protocol)
    } catch {
        return false
    }
}

// datetime-local inputs expect local time without a zone
const toLocalInput = (iso?: string) => {
    if (!iso) return ''
    const d = new Date(iso)
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

function toForm(item: ContentItem): Form {
    return {
        title: item.title ?? '',
        slug: item.slug ?? '',
        excerpt: item.excerpt ?? '',
        authorName: item.author?.name ?? '',
        type: item.type,
        status: item.status,
        scheduledAt: toLocalInput(item.scheduledAt),
        category: item.category ?? '',
        tags: (item.tags ?? []).join(', '),
        featured: Boolean(item.featured),
        metaTitle: item.seo?.metaTitle ?? '',
        metaDescription: item.seo?.metaDescription ?? '',
        canonicalUrl: item.seo?.canonicalUrl ?? '',
        coverUrl: item.coverImage?.url ?? '',
        coverAlt: item.coverImage?.alt ?? '',
        clientName: item.caseStudy?.client?.name ?? '',
        clientIndustry: item.caseStudy?.client?.industry ?? '',
        clientLogo: item.caseStudy?.client?.logo ?? '',
        challenge: item.caseStudy?.challenge ?? '',
        solution: item.caseStudy?.solution ?? '',
        quote: item.caseStudy?.testimonial?.quote ?? '',
        quoteAuthor: item.caseStudy?.testimonial?.author ?? '',
        quoteRole: item.caseStudy?.testimonial?.role ?? '',
    }
}

// The API requires cover image dimensions, so read them from the image itself
function imageSize(url: string): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
        const img = new window.Image()
        img.onload = () => resolve({ width: img.naturalWidth || 1200, height: img.naturalHeight || 630 })
        img.onerror = () => reject(new Error('The cover image URL could not be loaded.'))
        img.src = url
    })
}

function buildCaseStudy(form: Form, metrics: Metric[]): CaseStudyData | undefined {
    const results = metrics
        .map((m) => ({ metric: m.metric.trim(), value: m.value.trim() }))
        .filter((m) => m.metric || m.value)
    const text = [form.clientName, form.clientIndustry, form.clientLogo, form.challenge, form.solution, form.quote, form.quoteAuthor, form.quoteRole]
    if (!results.length && text.every((v) => !v.trim())) return undefined
    if (!isHttpUrl(form.clientLogo.trim())) {
        throw new Error('Case study details need a client logo URL (the API requires one).')
    }
    return {
        client: { name: form.clientName.trim(), industry: form.clientIndustry.trim(), logo: form.clientLogo.trim() },
        challenge: form.challenge.trim(),
        solution: form.solution.trim(),
        results,
        testimonial: { quote: form.quote.trim(), author: form.quoteAuthor.trim(), role: form.quoteRole.trim() },
    }
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
    return (
        <label className="block space-y-2">
            <span className="flex justify-between gap-2">
                <span className="label">{label}</span>
                {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
            </span>
            {children}
        </label>
    )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="soft-card space-y-4 p-6">
            <h2 className="font-heading text-lg font-bold">{title}</h2>
            {children}
        </section>
    )
}

const SMALL = 'input px-4 py-2 text-sm'

export default function ContentEditorClient({ id }: { id?: string }) {
    const router = useRouter()
    const { user } = useAdmin()
    const [form, setForm] = useState<Form>(EMPTY_FORM)
    const [metrics, setMetrics] = useState<Metric[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [original, setOriginal] = useState<ContentItem | null>(null)
    const [slugEdited, setSlugEdited] = useState(Boolean(id))
    const [loading, setLoading] = useState(Boolean(id))
    const [loadFailed, setLoadFailed] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')
    const dirty = useRef(false)

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({ link: false }),
            Link.configure({ openOnClick: false }),
            Image,
            Placeholder.configure({ placeholder: 'Start writing…' }),
        ],
        editorProps: {
            attributes: { class: 'min-h-[400px] p-6', 'aria-label': 'Body' },
        },
        onUpdate: () => { dirty.current = true },
    })

    useEffect(() => {
        adminApi.categories.list().then(setCategories).catch((e) => setError(toMessage(e)))
    }, [])

    useEffect(() => {
        if (!id) return
        let cancelled = false
        adminApi.content.getById(id)
            .then((item) => {
                if (cancelled) return
                setOriginal(item)
                setForm(toForm(item))
                setMetrics(item.caseStudy?.results ?? [])
            })
            .catch((e) => {
                if (cancelled) return
                setError(toMessage(e))
                // Never allow saving over content that failed to load
                setLoadFailed(true)
            })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [id])

    // Fill the editor once both it and the content are ready
    // Only once: saving must not move the cursor, and Undo must not be able to blank the body
    const filled = useRef(false)
    useEffect(() => {
        if (!editor || !original || filled.current) return
        filled.current = true
        editor.chain().setMeta('addToHistory', false).setContent(original.body ?? '', { emitUpdate: false }).run()
    }, [editor, original])

    useEffect(() => {
        const warn = (e: BeforeUnloadEvent) => {
            if (dirty.current) e.preventDefault()
        }
        window.addEventListener('beforeunload', warn)
        return () => window.removeEventListener('beforeunload', warn)
    }, [])

    const set = <K extends keyof Form>(key: K, value: Form[K]) => {
        dirty.current = true
        setNotice('')
        setForm((prev) => ({ ...prev, [key]: value }))
    }

    const bind = (key: keyof Form) => ({
        value: form[key] as string,
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(key, e.target.value as never),
    })

    const setTitle = (title: string) => {
        set('title', title)
        if (!slugEdited) set('slug', slugify(title))
    }

    const updateMetric = (index: number, patch: Partial<Metric>) => {
        dirty.current = true
        setMetrics((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)))
    }

    const buildPayload = async (): Promise<ContentPayload> => {
        if (!editor) throw new Error('The editor is still loading.')
        const title = form.title.trim()
        const excerpt = form.excerpt.trim()
        const slug = slugify(form.slug || title)
        if (!title) throw new Error('Title is required.')
        if (!excerpt) throw new Error('Excerpt is required.')
        if (!slug) throw new Error('Slug needs at least one letter or number.')

        const canonicalUrl = form.canonicalUrl.trim()
        if (canonicalUrl && !isHttpUrl(canonicalUrl)) throw new Error('Canonical URL must be a full http(s) URL.')

        // Keep SEO fields this form does not edit (Open Graph, keywords and so on)
        const seo = {
            ...original?.seo,
            metaTitle: form.metaTitle.trim() || undefined,
            metaDescription: form.metaDescription.trim() || undefined,
            canonicalUrl: canonicalUrl || undefined,
        }

        const payload: ContentPayload = {
            title,
            slug,
            excerpt,
            body: editor.getJSON() as TiptapContent,
            type: form.type,
            status: form.status,
            seo,
            category: form.category,
            tags: Array.from(new Set(form.tags.split(',').map((t) => t.trim()).filter(Boolean))),
            featured: form.featured,
        }

        if (!id) {
            payload.author = { name: form.authorName.trim() || user?.name || 'Aplict Solutions' }
        } else if (form.authorName.trim() && form.authorName.trim() !== original?.author?.name) {
            payload.author = { ...original?.author, name: form.authorName.trim() }
        }

        if (form.status === 'scheduled') {
            const when = new Date(form.scheduledAt)
            if (Number.isNaN(when.getTime()) || when <= new Date()) throw new Error('Choose a future publish date.')
            payload.scheduledAt = when.toISOString()
        }

        const coverUrl = form.coverUrl.trim()
        if (coverUrl) {
            if (!isHttpUrl(coverUrl)) throw new Error('Cover image must be a full http(s) URL.')
            const unchanged = original?.coverImage?.url === coverUrl && original.coverImage.width && original.coverImage.height
            const size = unchanged
                ? { width: original!.coverImage!.width!, height: original!.coverImage!.height! }
                : await imageSize(coverUrl)
            payload.coverImage = { url: coverUrl, alt: form.coverAlt.trim() || title, ...size }
        }

        if (form.type === 'case-study') payload.caseStudy = buildCaseStudy(form, metrics)

        return payload
    }

    const save = async (status?: ContentStatus) => {
        setError('')
        setNotice('')
        setSaving(true)
        try {
            const payload = await buildPayload()
            if (status) payload.status = status
            if (id) {
                const saved = await adminApi.content.update(id, payload)
                dirty.current = false
                setOriginal(saved)
                setForm(toForm(saved))
                setNotice('Saved.')
            } else {
                const created = await adminApi.content.create(payload)
                dirty.current = false
                router.replace(`/admin/content/${created._id}/edit`)
                return
            }
        } catch (e) {
            setError(toMessage(e))
        }
        setSaving(false)
    }

    const archive = async () => {
        if (!id || !window.confirm('Archive this content? It will be removed from the public site.')) return
        setSaving(true)
        try {
            await adminApi.content.delete(id)
            dirty.current = false
            router.push('/admin/content')
        } catch (e) {
            setError(toMessage(e))
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-4 lg:col-span-2"><Skeleton className="h-16" /><Skeleton className="h-[480px]" /></div>
                <div className="space-y-4"><Skeleton className="h-48" /><Skeleton className="h-64" /></div>
            </div>
        )
    }

    if (loadFailed) return <ErrorBanner message={error} onRetry={() => window.location.reload()} />

    // A saved category that has since been deactivated must stay selectable
    const categoryNames = Array.from(new Set([...categories.map((c) => c.name), form.category].filter(Boolean)))

    return (
        <form onSubmit={(e) => { e.preventDefault(); save() }} className="space-y-4">
            <ErrorBanner message={error} />
            {notice && <p role="status" className="rounded-xl bg-aqua-green/20 px-4 py-3 text-sm text-aqua-green">{notice}</p>}

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="min-w-0 space-y-4 lg:col-span-2">
                    <input aria-label="Title" placeholder="Title" maxLength={200} className="input font-heading text-2xl" value={form.title} onChange={(e) => setTitle(e.target.value)} />
                    <Field label="Slug">
                        <input className={SMALL} value={form.slug} onChange={(e) => { setSlugEdited(true); set('slug', e.target.value.toLowerCase().replace(/\s+/g, '-')) }} />
                    </Field>
                    <Field label="Excerpt" hint={`${form.excerpt.length}/500`}>
                        <textarea rows={3} maxLength={500} className="input" {...bind('excerpt')} />
                    </Field>
                    <RichTextEditor editor={editor} />

                    {form.type === 'case-study' && (
                        <Card title="Case study">
                            <p className="text-sm text-muted-foreground">Leave this whole section empty, or include a client logo URL.</p>
                            <div className="grid gap-4 sm:grid-cols-3">
                                <Field label="Client"><input className={SMALL} {...bind('clientName')} /></Field>
                                <Field label="Industry"><input className={SMALL} {...bind('clientIndustry')} /></Field>
                                <Field label="Logo URL"><input type="url" className={SMALL} {...bind('clientLogo')} /></Field>
                            </div>
                            <Field label="Challenge"><textarea rows={4} className="input" {...bind('challenge')} /></Field>
                            <Field label="Solution"><textarea rows={4} className="input" {...bind('solution')} /></Field>
                            <div className="space-y-2">
                                <span className="label">Results</span>
                                {metrics.map((m, i) => (
                                    <div key={i} className="flex flex-wrap gap-2">
                                        <input aria-label={`Result ${i + 1} label`} placeholder="Metric" className={`${SMALL} flex-1`} value={m.metric} onChange={(e) => updateMetric(i, { metric: e.target.value })} />
                                        <input aria-label={`Result ${i + 1} value`} placeholder="Value" className={`${SMALL} flex-1`} value={m.value} onChange={(e) => updateMetric(i, { value: e.target.value })} />
                                        <button type="button" className="btn btn-outline px-4 py-2 text-sm" onClick={() => { dirty.current = true; setMetrics((prev) => prev.filter((_, n) => n !== i)) }}>Remove</button>
                                    </div>
                                ))}
                                <button type="button" className="btn btn-outline px-4 py-2 text-sm" onClick={() => setMetrics((prev) => [...prev, { metric: '', value: '' }])}>+ Add result</button>
                            </div>
                            <Field label="Testimonial quote"><textarea rows={2} className="input" {...bind('quote')} /></Field>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Quote author"><input className={SMALL} {...bind('quoteAuthor')} /></Field>
                                <Field label="Author role"><input className={SMALL} {...bind('quoteRole')} /></Field>
                            </div>
                        </Card>
                    )}
                </div>

                <aside className="space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto">
                    <Card title="Publish">
                        <Field label="Status">
                            <select className={`${SMALL} capitalize`} {...bind('status')}>
                                {CONTENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </Field>
                        {form.status === 'scheduled' && (
                            <Field label="Publish at"><input type="datetime-local" className={SMALL} {...bind('scheduledAt')} /></Field>
                        )}
                        <div className="flex flex-wrap gap-2">
                            <button type="submit" disabled={saving} className="btn btn-primary px-4 py-2 text-sm disabled:opacity-60">
                                {saving ? 'Saving…' : form.status === 'draft' ? 'Save Draft' : 'Save'}
                            </button>
                            {form.status === 'draft' && (
                                <button type="button" disabled={saving} onClick={() => save('published')} className="btn btn-secondary px-4 py-2 text-sm disabled:opacity-60">Publish</button>
                            )}
                            {id && original?.status !== 'archived' && (
                                <button type="button" disabled={saving} onClick={archive} className="btn btn-outline px-4 py-2 text-sm text-destructive disabled:opacity-60">Archive</button>
                            )}
                        </div>
                    </Card>

                    <Card title="SEO">
                        <Field label="Meta title" hint={`${form.metaTitle.length}/60`}><input maxLength={60} className={SMALL} {...bind('metaTitle')} /></Field>
                        <Field label="Meta description" hint={`${form.metaDescription.length}/160`}><textarea rows={3} maxLength={160} className={SMALL} {...bind('metaDescription')} /></Field>
                        <Field label="Canonical URL"><input type="url" className={SMALL} {...bind('canonicalUrl')} /></Field>
                    </Card>

                    <Card title="Content settings">
                        <Field label="Type">
                            <select className={SMALL} {...bind('type')}>
                                {CONTENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </Field>
                        <Field label="Category">
                            <select className={SMALL} {...bind('category')}>
                                <option value="">None</option>
                                {categoryNames.map((name) => <option key={name} value={name}>{name}</option>)}
                            </select>
                        </Field>
                        <Field label="Tags" hint="Comma separated"><input className={SMALL} {...bind('tags')} /></Field>
                        <Field label="Author"><input placeholder={user?.name || 'Aplict Solutions'} className={SMALL} {...bind('authorName')} /></Field>
                        <label className="flex items-center gap-3">
                            <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} />
                            <span className="label">Featured</span>
                        </label>
                        <Field label="Cover image URL"><input type="url" className={SMALL} {...bind('coverUrl')} /></Field>
                        {isHttpUrl(form.coverUrl) && (
                            <>
                                {/* Arbitrary hosts are allowed here, so next/image cannot be used */}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={form.coverUrl} alt={form.coverAlt || 'Cover preview'} className="aspect-video w-full rounded-xl border border-border object-cover" />
                                <Field label="Cover alt text"><input className={SMALL} {...bind('coverAlt')} /></Field>
                            </>
                        )}
                        {original?.coverImage?.url && !form.coverUrl.trim() && (
                            <p className="text-xs text-warning">The API cannot remove a cover image yet. Saving keeps the current one; enter a new URL to replace it.</p>
                        )}
                    </Card>
                </aside>
            </div>
        </form>
    )
}
