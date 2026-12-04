import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ClockIcon, EyeIcon } from '@heroicons/react/24/outline'
import type { ContentItem } from '@/types/blueprint'
import CategoryBadge from './CategoryBadge'

interface ContentHeaderProps {
    content: ContentItem
}

function formatDate(dateStr?: string): string {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return `${months[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`
}

function getGradient(type: string) {
    switch (type) {
        case 'blog':
            return 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))'
        case 'case-study':
            return 'linear-gradient(135deg, var(--color-accent), var(--color-primary))'
        case 'article':
            return 'linear-gradient(135deg, var(--color-secondary), var(--color-accent-2))'
        case 'research':
            return 'linear-gradient(135deg, var(--color-accent-2), var(--color-primary))'
        default:
            return 'linear-gradient(135deg, var(--color-card), var(--color-border))'
    }
}

function getLabel(type: string) {
    switch (type) {
        case 'blog': return 'Blog'
        case 'case-study': return 'Case Study'
        case 'article': return 'Article'
        case 'research': return 'Research'
        default: return 'Content'
    }
}

export default function ContentHeader({ content }: ContentHeaderProps) {
    const { title, excerpt, coverImage, type, category, author, publishedAt, readingTime, views } = content
    const displayDate = formatDate(publishedAt)
    const readingText = readingTime ? `${Math.ceil(readingTime)} min read` : 'Quick read'

    return (
        <div className="space-y-10 fade-in-up w-full">
            {/* 1. Breadcrumb */}
            <nav className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground font-sans">
                <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                <span className="text-border">/</span>
                <Link href="/blueprint" className="hover:text-primary transition-colors">The Blueprint</Link>
                <span className="text-border">/</span>
                <span className="capitalize">{type.replace('-', ' ')}</span>
                <span className="text-border">/</span>
                <span className="truncate max-w-[150px] sm:max-w-xs">{title}</span>
            </nav>

            {/* 2. Badges */}
            <div className="flex items-center gap-2">
                <CategoryBadge type={type} size="md" />
                {category && <CategoryBadge category={category} size="md" />}
            </div>

            {/* 3 & 4. Title & Excerpt */}
            <div className="space-y-6 max-w-4xl">
                <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl text-foreground font-bold leading-tight">
                    {title}
                </h1>
                {excerpt && (
                    <p className="font-serif italic text-xl md:text-2xl text-forest-mint max-w-3xl leading-relaxed">
                        {excerpt}
                    </p>
                )}
            </div>

            {/* 5. Meta row */}
            <div className="flex items-center flex-wrap gap-4 text-sm text-muted-foreground font-sans border-y border-border py-4">
                <div className="flex items-center gap-2">
                    {author?.avatar ? (
                        <Image src={author.avatar} alt={author.name} width={28} height={28} className="rounded-full object-cover" />
                    ) : (
                        <div className="w-7 h-7 rounded-full bg-gradient-teal text-primary-foreground flex items-center justify-center font-heading font-bold text-[10px]">
                            {author?.name?.charAt(0) || 'A'}
                        </div>
                    )}
                    <span className="font-medium text-foreground">{author?.name}</span>
                </div>
                <span className="hidden sm:inline">•</span>
                <span>{displayDate}</span>
                <span className="hidden sm:inline">•</span>
                <div className="flex items-center gap-1.5 shrink-0">
                    <ClockIcon className="w-4 h-4" />
                    {readingText}
                </div>
                <span className="hidden sm:inline">•</span>
                <div className="flex items-center gap-1.5 shrink-0">
                    <EyeIcon className="w-4 h-4" />
                    {views || 0} views
                </div>
            </div>

            {/* 6. Cover image or Gradient Banner */}
            <div className="relative w-full rounded-3xl overflow-hidden mt-8 shadow-sm">
                {coverImage ? (
                    <div className="relative w-full aspect-video md:aspect-[21/9] max-h-[600px] bg-card">
                        <Image
                            src={coverImage.url}
                            alt={coverImage.alt || title}
                            fill
                            priority
                            className="object-cover"
                            sizes="100vw"
                        />
                        {/* Subtle bottom gradient map matching site theme */}
                        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background via-background/50 to-transparent" />
                    </div>
                ) : (
                    <div
                        className="w-full h-64 md:h-80 flex items-center justify-center relative"
                        style={{ background: getGradient(type) }}
                    >
                        <h2 className="font-heading text-4xl md:text-6xl text-white/20 font-bold uppercase tracking-widest z-10">
                            {getLabel(type)}
                        </h2>
                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background via-background/40 to-transparent" />
                    </div>
                )}
            </div>

            {/* 7. Type-specific callout (Case Study metrics) */}
            {type === 'case-study' && content.caseStudy?.results && content.caseStudy.results.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-6 -mx-4 sm:mx-0 px-4 sm:px-0">
                    {content.caseStudy.results.map((result, idx) => (
                        <div key={idx} className="soft-card p-6 border-l-4 border-l-accent flex flex-col justify-center transition-transform hover:-translate-y-1 duration-300">
                            <div className="text-3xl md:text-4xl font-heading font-bold text-accent mb-2">
                                {result.value}
                            </div>
                            <div className="text-sm font-sans text-muted-foreground uppercase tracking-widest font-medium">
                                {result.metric}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
