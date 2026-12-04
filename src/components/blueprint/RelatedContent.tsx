import React from 'react'
import Link from 'next/link'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import type { ContentItem } from '@/types/blueprint'
import ContentCard from './ContentCard'

interface RelatedContentProps {
    items: ContentItem[]
    currentSlug: string
}

export default function RelatedContent({ items, currentSlug }: RelatedContentProps) {
    const filteredItems = items.filter((item) => item.slug !== currentSlug).slice(0, 3)

    if (filteredItems.length === 0) return null

    return (
        <div className="space-y-12">
            <div className="space-y-2">
                <h2 className="font-heading text-2xl md:text-3xl text-foreground font-bold">More to read</h2>
                <p className="text-muted-foreground text-lg">Continue exploring</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map((item) => (
                    <ContentCard key={item._id} item={item} variant="card" />
                ))}
            </div>

            <div className="soft-card p-8 md:p-12 text-center max-w-3xl mx-auto space-y-6 mt-16 border border-border">
                <h3 className="font-heading text-xl md:text-2xl text-foreground font-bold">
                    Enjoyed this? Let's talk about your project.
                </h3>
                <Link href="/contact-us" className="btn btn-primary inline-flex items-center gap-2">
                    Start a Conversation
                    <ArrowRightIcon className="w-5 h-5" />
                </Link>
            </div>
        </div>
    )
}
