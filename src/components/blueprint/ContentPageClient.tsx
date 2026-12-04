'use client'

import React, { useEffect, useState } from 'react'
import { blueprintApi } from '@/lib/blueprint-api'
import type { ContentItem, TiptapNode } from '@/types/blueprint'
import ContentHeader from './ContentHeader'
import ContentSidebar from './ContentSidebar'
import TiptapRenderer from './TiptapRenderer'
import RelatedContent from './RelatedContent'
import ShareButtons from './ShareButtons'
import { ArrowDownTrayIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline'
import Image from 'next/image'

interface ContentPageClientProps {
    content: ContentItem
    relatedContent: ContentItem[]
}

function slugifyHeading(text: string): string {
    return text.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .trim()
}

function extractText(node: TiptapNode): string {
    if (node.text) return node.text
    return (node.content || []).map(extractText).join('')
}

export default function ContentPageClient({ content, relatedContent }: ContentPageClientProps) {
    const [progress, setProgress] = useState(0)
    const [activeTocId, setActiveTocId] = useState<string | null>(null)

    // 1. View tracking
    useEffect(() => {
        blueprintApi.trackView(content.slug).catch(console.error)
    }, [content.slug])

    // 2. Reading progress bar
    useEffect(() => {
        const handleScroll = () => {
            const article = document.getElementById('article-content')
            if (!article) return

            const scrollTop = window.scrollY
            const articleTop = article.offsetTop
            const articleHeight = article.offsetHeight
            const windowHeight = window.innerHeight

            const scrollProgress = ((scrollTop - articleTop) / (articleHeight - windowHeight)) * 100
            setProgress(Math.min(Math.max(scrollProgress, 0), 100))
        }

        window.addEventListener('scroll', handleScroll, { passive: true })
        handleScroll() // Initial check
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    // 3. Extract TOC
    const tocItems: Array<{ id: string; text: string; level: number }> = []

    const extractTOC = (node: TiptapNode) => {
        if (node.type === 'heading' && node.attrs?.level) {
            const level = node.attrs.level as number
            if (level === 2 || level === 3) {
                const text = extractText(node)
                const id = slugifyHeading(text)
                if (text) {
                    tocItems.push({ id, text, level })
                }
            }
        }
        if (node.content) {
            node.content.forEach(extractTOC)
        }
    }

    if (content.body && content.body.content) {
        content.body.content.forEach(extractTOC)
    }

    // 4. Active TOC section tracking
    useEffect(() => {
        if (tocItems.length === 0) return

        const observer = new IntersectionObserver(
            (entries) => {
                const visibleEntries = entries.filter((entry) => entry.isIntersecting)
                if (visibleEntries.length > 0) {
                    setActiveTocId(visibleEntries[0].target.id)
                }
            },
            { rootMargin: '-100px 0px -60% 0px', threshold: 0 }
        )

        tocItems.forEach((item) => {
            const el = document.getElementById(item.id)
            if (el) observer.observe(el)
        })

        return () => observer.disconnect()
    }, [tocItems])

    const handleTocClick = (id: string) => {
        const el = document.getElementById(id)
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' })
        }
    }

    return (
        <>
            {/* Progress Bar */}
            <div
                className="fixed top-0 left-0 right-0 h-[3px] z-[9999] transition-transform duration-100 origin-left"
                style={{
                    background: 'linear-gradient(90deg, #1D9689, #1DE289)',
                    transform: `scaleX(${progress / 100})`
                }}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 lg:py-24">
                {/* Full-width header */}
                <ContentHeader content={content} />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-16 md:mt-24">

                    {/* Main Content Column */}
                    <div className="lg:col-span-8 space-y-16">
                        {/* Tiptap Article Body */}
                        {content.body ? (
                            <TiptapRenderer content={content.body} />
                        ) : (
                            <p className="text-muted-foreground italic">No content body available.</p>
                        )}

                        {/* Type-Specific Section */}
                        {content.type === 'case-study' && content.caseStudy?.testimonial && (
                            <div className="soft-card p-8 md:p-12 border-l-4 border-l-primary fade-in-up my-12">
                                <blockquote className="space-y-6">
                                    <div className="text-6xl text-primary/20 font-serif leading-none h-8">"</div>
                                    <p className="font-serif italic text-xl md:text-2xl text-forest-mint leading-relaxed relative z-10">
                                        {content.caseStudy.testimonial.quote}
                                    </p>
                                    <footer className="text-sm text-muted-foreground font-sans">
                                        — <span className="text-foreground font-medium">{content.caseStudy.testimonial.author}</span>, {content.caseStudy.testimonial.role}
                                    </footer>
                                </blockquote>
                            </div>
                        )}

                        {content.type === 'research' && content.research && (
                            <div className="space-y-12 fade-in-up py-8">
                                {content.research.abstract && (
                                    <div className="prose-styles">
                                        <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Abstract</h2>
                                        <p className="font-sans text-lg text-foreground leading-relaxed">{content.research.abstract}</p>
                                    </div>
                                )}

                                {content.research.downloadPdf && (
                                    <div className="soft-card p-8 bg-gradient-to-br from-card flex flex-col md:flex-row items-center justify-between gap-6 border-accent/20">
                                        <div className="space-y-2 text-center md:text-left">
                                            <h3 className="font-heading text-xl font-bold text-foreground">Read the Full Research</h3>
                                            <p className="text-sm text-muted-foreground">Download the comprehensive PDF report.</p>
                                        </div>
                                        <a
                                            href={content.research.downloadPdf}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-primary inline-flex items-center gap-2 shrink-0"
                                        >
                                            <ArrowDownTrayIcon className="w-5 h-5" />
                                            Download PDF
                                        </a>
                                    </div>
                                )}

                                {content.research.findings && content.research.findings.length > 0 && (
                                    <div className="space-y-6">
                                        <h3 className="font-heading text-2xl font-bold text-foreground">Key Findings</h3>
                                        <div className="space-y-4">
                                            {content.research.findings.map((finding, idx) => (
                                                <div key={idx} className="flex gap-4 items-start">
                                                    <div className="shrink-0 w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-heading font-bold text-sm mt-0.5">
                                                        {idx + 1}
                                                    </div>
                                                    <p className="font-sans text-foreground leading-relaxed pt-1">{finding}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {content.type === 'article' && content.article?.externalLinks && content.article.externalLinks.length > 0 && (
                            <div className="space-y-6 pt-8 border-t border-border/50 fade-in-up">
                                <h3 className="font-heading text-xl font-bold text-foreground">Further Reading</h3>
                                <ul className="space-y-3">
                                    {content.article.externalLinks.map((link, idx) => (
                                        <li key={idx}>
                                            <a
                                                href={link.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 text-accent hover:text-primary font-sans text-sm transition-colors group"
                                            >
                                                <span className="group-hover:underline">{link.label}</span>
                                                <ArrowTopRightOnSquareIcon className="w-4 h-4 opacity-70" />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Mobile Share & Author (hidden on desktop where sidebar exists) */}
                        <div className="block lg:hidden space-y-12 pt-8 border-t border-border">
                            {/* Share Section */}
                            <div className="space-y-4">
                                <h4 className="text-xs uppercase tracking-widest text-muted-foreground font-heading font-semibold text-center">
                                    Share this piece
                                </h4>
                                <div className="flex justify-center">
                                    <ShareButtons title={content.title} />
                                </div>
                            </div>

                            {/* Author Info */}
                            {content.author && (
                                <div className="soft-card p-6 flex flex-col items-center text-center space-y-4">
                                    <div className="shrink-0">
                                        {content.author.avatar ? (
                                            <Image width={64} height={64} src={content.author.avatar} alt={content.author.name} className="w-16 h-16 rounded-full object-cover" />
                                        ) : (
                                            <div className="w-16 h-16 rounded-full bg-gradient-teal text-primary-foreground flex items-center justify-center font-heading font-bold text-xl">
                                                {content.author.name?.charAt(0) || 'A'}
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <h5 className="font-heading text-lg font-semibold text-foreground">{content.author.name}</h5>
                                        {content.author.bio && <p className="text-sm text-muted-foreground">{content.author.bio}</p>}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar Column */}
                    <div className="lg:col-span-4 relative">
                        <ContentSidebar
                            content={content}
                            tocItems={tocItems}
                            activeTocId={activeTocId}
                            onTocClick={handleTocClick}
                        />
                    </div>
                </div>
            </div>

            {/* Related Content (full width bottom) */}
            <div className="border-t border-border bg-background-alt py-16 md:py-24 fade-in-up">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <RelatedContent items={relatedContent} currentSlug={content.slug} />
                </div>
            </div>
        </>
    )
}
