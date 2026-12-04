'use client'

import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircleIcon, DocumentTextIcon, EyeIcon, TagIcon } from '@heroicons/react/24/outline'
import { adminApi, type DashboardStats, type MonthlyActivity } from '@/lib/admin-api'
import type { ContentItem } from '@/types/blueprint'
import { EmptyState, ErrorBanner, Skeleton, StatusPill, TypeBadge, formatDate, toMessage } from '@/components/admin/ui'

interface DashboardData {
    stats: DashboardStats
    activity: MonthlyActivity[]
    recent: ContentItem[]
    total: number
    categories: number
}

function ViewsChart({ data }: { data: MonthlyActivity[] }) {
    const max = Math.max(1, ...data.map((d) => d.views))
    const ticks = Array.from(new Set([max, Math.round(max / 2), 0]))

    return (
        <section className="soft-card p-6">
            <h2 className="font-heading text-xl font-bold">Views by publish month</h2>
            <p className="mt-1 text-sm text-muted-foreground">Total views of content published in each of the last 12 months</p>
            <div className="mt-6 overflow-x-auto">
                <div className="flex min-w-[32rem] gap-3">
                    <div className="flex h-48 flex-col justify-between text-right text-xs text-muted-foreground">
                        {ticks.map((t) => <span key={t}>{t.toLocaleString()}</span>)}
                    </div>
                    <div className="flex flex-1 gap-2">
                        {data.map((d) => (
                            <div key={d.month} className="flex flex-1 flex-col items-center gap-2">
                                <div className="flex h-48 w-full items-end border-b border-border">
                                    <div
                                        role="img"
                                        aria-label={`${d.month}: ${d.views} views, ${d.count} published`}
                                        title={`${d.month}: ${d.views.toLocaleString()} views, ${d.count} published`}
                                        className="w-full rounded-t-md bg-primary transition-all duration-200 hover:bg-accent"
                                        style={{ height: `${(d.views / max) * 100}%` }}
                                    />
                                </div>
                                <span className="text-xs text-muted-foreground">{d.month.split(' ')[0]}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}

export default function DashboardClient() {
    const [data, setData] = useState<DashboardData | null>(null)
    const [error, setError] = useState('')

    const load = useCallback(async () => {
        setError('')
        try {
            const [stats, activity, list, categories] = await Promise.all([
                adminApi.analytics.overview(),
                adminApi.analytics.activity(),
                adminApi.content.list({ limit: 10 }),
                adminApi.categories.list(),
            ])
            setData({ stats, activity, recent: list.data, total: list.pagination.total, categories: categories.length })
        } catch (e) {
            setError(toMessage(e))
        }
    }, [])

    useEffect(() => { load() }, [load])

    const archive = async (item: ContentItem) => {
        if (!window.confirm(`Archive "${item.title}"? It will be removed from the public site.`)) return
        try {
            await adminApi.content.delete(item._id)
            await load()
        } catch (e) {
            setError(toMessage(e))
        }
    }

    if (!data) {
        if (error) return <ErrorBanner message={error} onRetry={load} />
        return (
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36" />)}
                </div>
                <Skeleton className="h-72" />
                <Skeleton className="h-96" />
            </div>
        )
    }

    const cards = [
        { label: 'Total Content', value: data.total, icon: DocumentTextIcon },
        { label: 'Published', value: data.stats.content.totalPublished, icon: CheckCircleIcon },
        { label: 'Total Views', value: data.stats.engagement.totalViews, icon: EyeIcon },
        { label: 'Categories', value: data.categories, icon: TagIcon },
    ]

    return (
        <div className="space-y-6">
            <ErrorBanner message={error} onRetry={load} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map(({ label, value, icon: Icon }) => (
                    <div key={label} className="soft-card p-6">
                        <Icon className="h-6 w-6 text-primary" />
                        <p className="gradient-text mt-3 font-heading text-4xl font-bold">{value.toLocaleString()}</p>
                        <p className="label mt-1">{label}</p>
                    </div>
                ))}
            </div>

            <ViewsChart data={data.activity} />

            <section className="soft-card p-6">
                <h2 className="font-heading text-xl font-bold">Recent content</h2>
                {data.recent.length === 0 ? (
                    <EmptyState text="No content yet." href="/admin/content/new" cta="Create content" />
                ) : (
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[44rem] border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-border text-left">
                                    {['Title', 'Type', 'Status', 'Views', 'Date', 'Actions'].map((h) => (
                                        <th key={h} className="label px-3 py-3">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {data.recent.map((item) => (
                                    <tr key={item._id} className="border-b border-border transition-all duration-200 hover:bg-lapis-blue/20">
                                        <td className="max-w-xs truncate px-3 py-3 font-medium">{item.title}</td>
                                        <td className="px-3 py-3"><TypeBadge type={item.type} /></td>
                                        <td className="px-3 py-3"><StatusPill status={item.status} /></td>
                                        <td className="px-3 py-3">{(item.views ?? 0).toLocaleString()}</td>
                                        <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">{formatDate(item.publishedAt ?? item.createdAt)}</td>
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
            </section>
        </div>
    )
}
