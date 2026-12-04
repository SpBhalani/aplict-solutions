import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { ContentItem } from '@/types/blueprint'
import CategoryBadge from '../blueprint/CategoryBadge'
import { ArrowRightIcon } from '@heroicons/react/24/outline'

interface HomepageBlueprintSectionProps {
    items: ContentItem[]
}

function formatDate(dateStr?: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

function getGradient(type: string) {
    switch (type) {
        case 'blog':
            return 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))'
        case 'case-study':
            return 'linear-gradient(135deg, var(--color-accent), var(--color-primary))'
        case 'article':
            return 'linear-gradient(135deg, var(--color-secondary), #3588FF)'
        case 'research':
            return 'linear-gradient(135deg, #3588FF, var(--color-primary))'
        default:
            return 'linear-gradient(135deg, var(--color-card), var(--color-border))'
    }
}

function getAccentColor(type: string) {
    switch (type) {
        case 'blog': return 'bg-primary'
        case 'case-study': return 'bg-accent'
        case 'article': return 'bg-accent-2'
        case 'research': return 'bg-secondary'
        default: return 'bg-primary'
    }
}

export default function HomepageBlueprintSection({ items }: HomepageBlueprintSectionProps) {
    if (!items || items.length === 0) return null

    const heroItem = items[0]
    const rightColumnItems = items.slice(1, 4) // Ensure we take at most 3 items for right col

    return (
        <section id="blueprint-preview" className="relative py-24 md:py-32 overflow-hidden scroll-reveal min-h-[600px] z-10 bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
                    <span className="label block mb-4 fade-in-up" style={{ animationDelay: '100ms' }}>
                        From The Blueprint
                    </span>
                    <h2 className="font-heading text-4xl md:text-5xl lg:text-6xl text-foreground font-bold leading-tight mb-6 fade-in-up" style={{ animationDelay: '200ms' }}>
                        Thinking out loud.<br />
                        <span className="gradient-text whitespace-nowrap">Building in public.</span>
                    </h2>
                    <p className="text-lg md:text-xl text-muted-foreground font-sans max-w-2xl mx-auto leading-relaxed fade-in-up" style={{ animationDelay: '300ms' }}>
                        Insights on engineering, AI, transformation and strategy
                        — written by the team actively building Aplict Solutions.
                    </p>
                </div>

                {/* Content Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 fade-in-up" style={{ animationDelay: '400ms' }}>

                    {/* HERO CARD (col-span-3) */}
                    <Link
                        href={`/blueprint/${heroItem.slug}`}
                        className="soft-card relative lg:col-span-3 w-full h-80 md:h-96 min-h-[400px] rounded-3xl overflow-hidden group flex flex-col justify-end p-6 md:p-10 border border-border transition-all duration-300 hover:border-primary/50"
                    >
                        {/* Background */}
                        <div className="absolute inset-0 w-full h-full z-0 transition-transform duration-700 ease-out group-hover:scale-105">
                            {heroItem.coverImage ? (
                                <>
                                    <Image
                                        src={heroItem.coverImage.url}
                                        alt={heroItem.coverImage.alt || heroItem.title}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 1024px) 100vw, 60vw"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/60 to-transparent z-10 pointer-events-none mix-blend-multiply" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent z-10 pointer-events-none" />
                                </>
                            ) : (
                                <>
                                    <div
                                        className="w-full h-full"
                                        style={{ background: getGradient(heroItem.type) }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent z-10 pointer-events-none" />
                                </>
                            )}
                        </div>

                        {/* Content (Z-20) */}
                        <div className="relative z-20 space-y-4 max-w-xl">
                            <CategoryBadge type={heroItem.type} size="sm" />
                            <h3 className="font-heading text-2xl md:text-3xl lg:text-4xl text-white font-bold leading-tight group-hover:text-primary transition-colors">
                                {heroItem.title}
                            </h3>
                            {heroItem.excerpt && (
                                <div className="font-sans text-sm md:text-base text-gray-300 line-clamp-2 leading-relaxed max-w-md">
                                    {heroItem.excerpt}
                                </div>
                            )}
                            <div className="flex items-center gap-2 text-xs md:text-sm text-gray-400 font-sans pt-2">
                                <span className="font-medium text-gray-200">{heroItem.author.name}</span>
                                <span>&middot;</span>
                                <span>{formatDate(heroItem.publishedAt)}</span>
                                <span>&middot;</span>
                                <span>{Math.ceil(heroItem.readingTime || 5)} min read</span>
                            </div>
                        </div>
                    </Link>

                    {/* RIGHT COLUMN CARDS (col-span-2) */}
                    {rightColumnItems.length > 0 && (
                        <div className="lg:col-span-2 flex flex-col gap-4">
                            {rightColumnItems.map((item, idx) => (
                                <Link
                                    key={item._id}
                                    href={`/blueprint/${item.slug}`}
                                    className="soft-card relative flex flex-row items-center min-h-[120px] rounded-2xl overflow-hidden border border-border transition-all duration-300 hover:border-primary/50 group h-full"
                                >
                                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${getAccentColor(item.type)}`} />
                                    <div className="p-5 pl-7 flex-1 flex flex-col justify-center space-y-2 h-full">
                                        <div className="flex justify-between items-start gap-2">
                                            <CategoryBadge type={item.type} size="sm" />
                                        </div>
                                        <h4 className="font-heading text-base md:text-lg font-semibold text-foreground leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                                            {item.title}
                                        </h4>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground font-sans mt-auto pt-1">
                                            <span>{formatDate(item.publishedAt)}</span>
                                            <span>&middot;</span>
                                            <span>{Math.ceil(item.readingTime || 5)} min read</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}

                </div>

                {/* Footer CTA */}
                <div className="mt-16 text-center fade-in-up" style={{ animationDelay: '500ms' }}>
                    <div className="flex items-center justify-center gap-4 mb-8 max-w-xs mx-auto text-muted-foreground/30">
                        <div className="h-px bg-border flex-1" />
                        <span className="font-heading text-xs uppercase tracking-widest text-muted-foreground/50">The Blueprint</span>
                        <div className="h-px bg-border flex-1" />
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                        <span className="text-sm font-sans text-muted-foreground">
                            Join 500+ readers exploring these insights
                        </span>
                        <Link href="/blueprint" className="btn btn-primary inline-flex items-center gap-2">
                            Explore The Blueprint
                            <ArrowRightIcon className="w-4 h-4" />
                        </Link>
                        <div className="flex items-center gap-3">
                            <span className="inline-block bg-card border border-border px-3 py-1 rounded-full text-xs text-muted-foreground font-medium">
                                12+ Articles
                            </span>
                            <span className="inline-block bg-card border border-border px-3 py-1 rounded-full text-xs text-muted-foreground font-medium">
                                4 Categories
                            </span>
                        </div>
                    </div>
                </div>

            </div>
        </section>
    )
}
