import React from 'react'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import type { ContentItem, PaginationMeta } from '@/types/blueprint'
import ContentCard from './ContentCard'

interface ContentFeedProps {
    items: ContentItem[]
    pagination: PaginationMeta | null
    loading: boolean
    isLoadingMore: boolean
    isSearchMode: boolean
    searchQuery: string
    activeLabel?: string // Optional label (e.g., "Engineering" or "Blog Posts")
    onLoadMore: () => void
    onClearSearch?: () => void
}

export default function ContentFeed({
    items,
    pagination,
    loading,
    isLoadingMore,
    isSearchMode,
    searchQuery,
    activeLabel,
    onLoadMore,
    onClearSearch,
}: ContentFeedProps) {

    // Section Header Text
    const renderHeader = () => {
        if (isSearchMode) {
            return (
                <div className="flex items-center justify-between pb-6 border-b border-border/50">
                    <h2 className="font-heading text-2xl md:text-3xl text-foreground font-bold">
                        Results for <span className="text-primary">"{searchQuery}"</span>
                    </h2>
                    <span className="text-sm text-muted-foreground">
                        {pagination?.total || items.length} results
                    </span>
                </div>
            )
        }

        return (
            <div className="flex items-center justify-between pb-6 border-b border-border/50">
                <h2 className="font-heading text-2xl md:text-3xl text-foreground font-bold">
                    {activeLabel || 'Latest Insights'}
                </h2>
                {pagination && (
                    <span className="text-sm text-muted-foreground">
                        {pagination.total} articles
                    </span>
                )}
            </div>
        )
    }

    // Loading Skeletons
    const renderSkeletons = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="soft-card p-0 flex flex-col h-full overflow-hidden">
                    <div className="w-full h-48 bg-card animate-pulse" />
                    <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                        <div className="space-y-3">
                            <div className="w-16 h-5 bg-card animate-pulse rounded-full" />
                            <div className="w-full h-6 bg-card animate-pulse rounded" />
                            <div className="w-5/6 h-6 bg-card animate-pulse rounded" />
                        </div>
                        <div className="w-full h-4 bg-card animate-pulse rounded mt-6" />
                    </div>
                </div>
            ))}
        </div>
    )

    // Empty Search State
    if (isSearchMode && !loading && items.length === 0) {
        return (
            <section className="w-full py-16 px-6 max-w-7xl mx-auto scroll-reveal">
                {renderHeader()}
                <div className="py-24 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-20 h-20 rounded-full glass flex items-center justify-center text-muted-foreground">
                        <MagnifyingGlassIcon className="w-10 h-10" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-2xl font-heading font-medium text-foreground">No results found</h3>
                        <p className="text-muted-foreground">
                            We couldn't find anything matching "{searchQuery}".<br />
                            Try different keywords or browse by category.
                        </p>
                    </div>
                    {onClearSearch && (
                        <button onClick={onClearSearch} className="btn-outline px-6 py-2 rounded-full border border-border hover:border-primary text-sm mt-4 transition-colors">
                            Clear search
                        </button>
                    )}
                </div>
            </section>
        )
    }

    // General Empty State
    if (!loading && items.length === 0) {
        return (
            <section className="w-full py-16 px-6 max-w-7xl mx-auto scroll-reveal">
                {renderHeader()}
                <div className="py-24 flex flex-col items-center justify-center text-center">
                    <div className="w-32 h-32 rounded-3xl gradient-card-bg mb-6 opacity-30 flex items-center justify-center backdrop-blur-3xl glass" />
                    <h3 className="text-xl font-heading font-medium text-foreground mb-2">No content here yet</h3>
                    <p className="text-muted-foreground">Check back soon for new insights.</p>
                </div>
            </section>
        )
    }

    return (
        <section className="w-full py-16 px-6 max-w-7xl mx-auto scroll-reveal min-h-[50vh]">
            <div className="space-y-8">
                {renderHeader()}

                {loading ? (
                    renderSkeletons()
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {items.map((item) => (
                            <ContentCard key={item._id} item={item} />
                        ))}
                    </div>
                )}

                {/* Load More */}
                {pagination?.hasNextPage && !loading && (
                    <div className="pt-12 pb-8 flex justify-center">
                        <button
                            onClick={onLoadMore}
                            disabled={isLoadingMore}
                            className="px-8 py-3 rounded-full border border-border hover:border-primary hover:text-primary transition-colors text-foreground font-medium flex items-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoadingMore ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                    Loading...
                                </>
                            ) : (
                                'Load More'
                            )}
                        </button>
                    </div>
                )}
            </div>
        </section>
    )
}
