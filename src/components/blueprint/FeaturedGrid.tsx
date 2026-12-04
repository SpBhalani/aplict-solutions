import React from 'react'
import type { ContentItem } from '@/types/blueprint'
import ContentCard from './ContentCard'

interface FeaturedGridProps {
    items: ContentItem[]
}

export default function FeaturedGrid({ items }: FeaturedGridProps) {
    if (!items || items.length === 0) return null

    return (
        <section className="w-full py-16 scroll-reveal">
            <div className="max-w-7xl mx-auto px-6 space-y-8">
                <div className="space-y-2">
                    <p className="text-accent font-heading font-bold uppercase tracking-widest text-sm">
                        Featured
                    </p>
                    <h2 className="font-heading text-4xl text-foreground font-bold">
                        Worth your time
                    </h2>
                </div>

                {/* 1 Item */}
                {items.length === 1 && (
                    <div className="w-full">
                        <ContentCard item={items[0]} variant="featured" priority={true} />
                    </div>
                )}

                {/* 2-3 Items */}
                {items.length > 1 && items.length <= 3 && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <ContentCard item={items[0]} variant="featured" priority={true} />
                        </div>
                        <div className="grid grid-cols-1 gap-6">
                            {items.slice(1).map((item) => (
                                <ContentCard key={item._id} item={item} variant="card" />
                            ))}
                        </div>
                    </div>
                )}

                {/* 4-6 Items (Asymmetric Editorial Layout) */}
                {items.length > 3 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Top row: 1 Large (Span 2) + 2 Standard stacked */}
                        <div className="md:col-span-2 lg:col-span-2">
                            <ContentCard item={items[0]} variant="featured" priority={true} />
                        </div>
                        <div className="flex flex-col gap-6 md:col-span-2 lg:col-span-1">
                            <div className="flex-1 min-h-[250px]">
                                <ContentCard item={items[1]} variant="card" />
                            </div>
                            <div className="flex-1 min-h-[250px]">
                                <ContentCard item={items[2]} variant="card" />
                            </div>
                        </div>

                        {/* Bottom row: 3 Standard items */}
                        {items.slice(3, 6).map((item) => (
                            <div key={item._id} className="w-full md:col-span-1 min-h-[300px]">
                                <ContentCard item={item} variant="card" />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    )
}
