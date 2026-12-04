import Link from 'next/link'
import type { ContentStatus, ContentType } from '@/types/blueprint'

export const CONTENT_TYPES: Array<{ value: ContentType; label: string }> = [
    { value: 'blog', label: 'Blog' },
    { value: 'case-study', label: 'Case Study' },
    { value: 'article', label: 'Article' },
    { value: 'research', label: 'Research' },
]

export const CONTENT_STATUSES: ContentStatus[] = ['draft', 'review', 'scheduled', 'published', 'archived']

const TYPE_CLASSES: Record<ContentType, string> = {
    'blog': 'bg-sea-teal/20 text-sea-teal',
    'case-study': 'bg-aqua-green/20 text-aqua-green',
    'article': 'bg-dodger-blue/20 text-dodger-blue',
    'research': 'bg-lapis-blue/60 text-foreground',
}

const STATUS_CLASSES: Record<ContentStatus, string> = {
    draft: 'bg-amber-500/20 text-warning',
    review: 'bg-dodger-blue/20 text-dodger-blue',
    scheduled: 'bg-lapis-blue/40 text-baby-blue',
    published: 'bg-aqua-green/20 text-aqua-green',
    archived: 'bg-slate-500/20 text-muted-foreground',
}

export const statusClasses = (status: ContentStatus) => STATUS_CLASSES[status]

const PILL = 'inline-flex items-center rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap capitalize'

export function TypeBadge({ type }: { type: ContentType }) {
    return <span className={`${PILL} ${TYPE_CLASSES[type]}`}>{CONTENT_TYPES.find((t) => t.value === type)?.label ?? type}</span>
}

export function StatusPill({ status }: { status: ContentStatus }) {
    return <span className={`${PILL} ${STATUS_CLASSES[status]}`}>{status}</span>
}

export function Skeleton({ className = 'h-12' }: { className?: string }) {
    return <div className={`animate-pulse bg-card rounded-xl ${className}`} />
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
    if (!message) return null
    return (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm">
            <span>{message}</span>
            {onRetry && (
                <button type="button" onClick={onRetry} className="btn btn-outline px-4 py-2 text-sm">Retry</button>
            )}
        </div>
    )
}

export function EmptyState({ text, href, cta }: { text: string; href?: string; cta?: string }) {
    return (
        <div className="flex flex-col items-center gap-4 py-12 text-center text-muted-foreground">
            <svg className="h-10 w-10 opacity-60" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859M2.25 13.5l2.4-8.1a2.25 2.25 0 012.158-1.65h10.384a2.25 2.25 0 012.158 1.65l2.4 8.1v4.5A2.25 2.25 0 0119.5 20.25h-15A2.25 2.25 0 012.25 18v-4.5z" />
            </svg>
            <p>{text}</p>
            {href && cta && <Link href={href} className="btn btn-primary px-4 py-2 text-sm">{cta}</Link>}
        </div>
    )
}

export const formatDate = (iso?: string) =>
    iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'

export const slugify = (value: string) =>
    value.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export const toMessage = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong')
