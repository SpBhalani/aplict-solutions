'use client'

import React, { useState, useEffect } from 'react'
import type { Category, ContentItem, ContentType, PaginationMeta, TagItem } from '@/types/blueprint'
import { useContentList } from '@/hooks/useBlueprint'
import { useBlueprintSearch } from '@/hooks/useBlueprintSearch'
import BlueprintHero from './BlueprintHero'
import FeaturedGrid from './FeaturedGrid'
import FilterBar from './FilterBar'
import ContentFeed from './ContentFeed'

interface BlueprintClientProps {
    initialFeatured: ContentItem[]
    initialContent: ContentItem[]
    initialPagination: PaginationMeta
    categories: Category[]
    tags: TagItem[] // Provided for robust feature parity if needed
}

export default function BlueprintClient({
    initialFeatured,
    initialContent,
    initialPagination,
    categories,
}: BlueprintClientProps) {
    // State for active filters
    const [activeType, setActiveType] = useState<ContentType | 'all'>('all')
    const [activeCategory, setActiveCategory] = useState<string | null>(null)

    // Custom hooks config
    const searchHook = useBlueprintSearch()

    // Note: we start useContentList with empty params but provide initial state
    // to avoid a redundant fetch on first load.
    const feedHook = useContentList({
        page: 1,
        limit: 12,
        sortBy: 'publishedAt',
        sortOrder: 'desc',
        type: activeType !== 'all' ? activeType : undefined,
        category: activeCategory || undefined,
    })

    // We maintain the authoritative list of items here locally to seamlessly blend initial vs fetched data.
    // When filters are cleared, we could use initial data, but feedHook will fetch anyway when params change.
    // To optimize, if params equal initial, avoid flash.
    const [currentContent, setCurrentContent] = useState<ContentItem[]>(initialContent)
    const [currentPagination, setCurrentPagination] = useState<PaginationMeta>(initialPagination)
    const [isInitialLoad, setIsInitialLoad] = useState(true)

    const isSearchMode = searchHook.query.length >= 2 || searchHook.hasSearched
    const hasFilters = activeType !== 'all' || activeCategory !== null
    const showFeatured = !isSearchMode && !hasFilters

    // Sync feedHook changes to local state, EXCEPT on first mount
    useEffect(() => {
        if (isInitialLoad) {
            setIsInitialLoad(false)
            return
        }

        if (!feedHook.loading && !feedHook.error) {
            // If we are loading more (page > 1), append items
            if (feedHook.params.page && feedHook.params.page > 1) {
                setCurrentContent(prev => {
                    // Prevent duplicates
                    const newItems = feedHook.items.filter(
                        item => !prev.some(p => p._id === item._id)
                    )
                    return [...prev, ...newItems]
                })
            } else {
                // First page of new filter
                setCurrentContent(feedHook.items)
            }
            if (feedHook.pagination) {
                setCurrentPagination(feedHook.pagination)
            }
        }
    }, [feedHook.items, feedHook.pagination, feedHook.loading, isInitialLoad, feedHook.error])

    const handleSearchChange = (query: string) => {
        searchHook.setQuery(query)
        searchHook.debouncedSearch(query, activeType !== 'all' ? activeType : undefined)
    }

    const handleClearSearch = () => {
        searchHook.clearSearch()
    }

    const handleTypeChange = (type: ContentType | 'all') => {
        setActiveType(type)
        searchHook.clearSearch()
        feedHook.updateParams({
            type: type !== 'all' ? type : undefined,
            category: activeCategory || undefined
        })
        window.scrollTo({ top: document.getElementById('feed-start')?.offsetTop || 500, behavior: 'smooth' })
    }

    const handleCategoryChange = (category: string | null) => {
        setActiveCategory(category)
        searchHook.clearSearch()
        feedHook.updateParams({
            type: activeType !== 'all' ? activeType : undefined,
            category: category || undefined
        })
        window.scrollTo({ top: document.getElementById('feed-start')?.offsetTop || 500, behavior: 'smooth' })
    }

    const handleClearAll = () => {
        setActiveType('all')
        setActiveCategory(null)
        searchHook.clearSearch()
        feedHook.updateParams({ type: undefined, category: undefined })
    }

    const handleLoadMore = () => {
        if (isSearchMode) {
            // Search hook doesn't support pagination via params natively yet, but could be added
            // For now, loadMore only for feedHook
        } else {
            feedHook.loadMore()
        }
    }

    // Derive active label for feed header
    let activeLabel = 'Latest Insights'
    if (activeCategory) activeLabel = activeCategory
    else if (activeType !== 'all') {
        switch (activeType) {
            case 'blog': activeLabel = 'Blog Posts'; break;
            case 'case-study': activeLabel = 'Case Studies'; break;
            case 'article': activeLabel = 'Articles'; break;
            case 'research': activeLabel = 'Research'; break;
        }
    }

    const displayContent = isSearchMode ? searchHook.results : currentContent
    const displayPagination = isSearchMode ? null : currentPagination
    const mainLoading = isSearchMode ? searchHook.loading : (feedHook.loading && feedHook.params.page === 1)
    const loadingMore = !isSearchMode && feedHook.loading && feedHook.params.page !== undefined && feedHook.params.page > 1

    return (
        <main className="min-h-screen bg-background">
            <BlueprintHero
                categories={categories}
                searchQuery={searchHook.query}
                onSearchChange={handleSearchChange}
                onCategoryClick={handleCategoryChange}
            />

            {showFeatured && <FeaturedGrid items={initialFeatured} />}

            <div id="feed-start">
                <FilterBar
                    activeType={activeType}
                    activeCategory={activeCategory}
                    categories={categories}
                    totalCount={currentPagination.total}
                    onTypeChange={handleTypeChange}
                    onCategoryChange={handleCategoryChange}
                    onClearAll={handleClearAll}
                />

                <ContentFeed
                    items={displayContent}
                    pagination={displayPagination}
                    loading={mainLoading}
                    isLoadingMore={loadingMore}
                    isSearchMode={isSearchMode}
                    searchQuery={searchHook.query}
                    activeLabel={activeLabel}
                    onLoadMore={handleLoadMore}
                    onClearSearch={handleClearSearch}
                />
            </div>
        </main>
    )
}
