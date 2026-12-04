'use client'

import React, { useState, useRef, useEffect } from 'react'
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/outline'
import type { Category, ContentType } from '@/types/blueprint'

interface FilterBarProps {
    activeType: ContentType | 'all'
    activeCategory: string | null
    categories: Category[]
    totalCount: number
    onTypeChange: (type: ContentType | 'all') => void
    onCategoryChange: (category: string | null) => void
    onClearAll: () => void
}

const TYPE_TABS: { value: ContentType | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'blog', label: 'Blog' },
    { value: 'case-study', label: 'Case Studies' },
    { value: 'article', label: 'Articles' },
    { value: 'research', label: 'Research' },
]

export default function FilterBar({
    activeType,
    activeCategory,
    categories,
    totalCount,
    onTypeChange,
    onCategoryChange,
    onClearAll,
}: FilterBarProps) {
    const [isCategoryOpen, setIsCategoryOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsCategoryOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const hasActiveFilters = activeType !== 'all' || activeCategory !== null
    const selectedCategoryObj = categories.find((c) => c.name === activeCategory)
    const activeTypeLabel = TYPE_TABS.find((t) => t.value === activeType)?.label

    return (
        <div className="sticky top-[64px] z-40 w-full glass border-b border-border shadow-sm py-4">
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                    {/* Left: Type Filter Tabs */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                        {TYPE_TABS.map((tab) => (
                            <button
                                key={tab.value}
                                onClick={() => onTypeChange(tab.value)}
                                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeType === tab.value
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-card text-muted-foreground border border-border hover:text-foreground hover:bg-card/80'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Right: Category Dropdown */}
                    <div className="relative" ref={dropdownRef}>
                        <button
                            onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                            className="flex items-center justify-between gap-3 px-4 py-2 text-sm font-medium rounded-full bg-card border border-border min-w-[180px] hover:border-primary transition-colors"
                        >
                            <span className={activeCategory ? 'text-foreground' : 'text-muted-foreground'}>
                                {activeCategory || 'Category'}
                            </span>
                            <ChevronDownIcon className={`w-4 h-4 transition-transform ${isCategoryOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isCategoryOpen && (
                            <div className="absolute right-0 top-full mt-2 w-56 glass border border-border rounded-xl shadow-lg p-2 z-50 fade-in-up">
                                <button
                                    onClick={() => {
                                        onCategoryChange(null)
                                        setIsCategoryOpen(false)
                                    }}
                                    className="w-full text-left px-3 py-2 text-sm text-foreground hover:bg-white/5 rounded-md transition-colors"
                                >
                                    All Categories
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat._id}
                                        onClick={() => {
                                            onCategoryChange(cat.name)
                                            setIsCategoryOpen(false)
                                        }}
                                        className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-white/5 rounded-md transition-colors group"
                                    >
                                        <span className="flex items-center gap-2 text-muted-foreground group-hover:text-foreground transition-colors">
                                            <span
                                                className="w-2 h-2 rounded-full"
                                                style={{ backgroundColor: cat.color || 'var(--color-primary)' }}
                                            />
                                            {cat.name}
                                        </span>
                                        <span className="text-xs text-muted-foreground/50">{cat.contentCount}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Active Filter Chips */}
                {hasActiveFilters && (
                    <div className="flex items-center flex-wrap gap-2 mt-4 pt-4 border-t border-border/50 fade-in-up">
                        <span className="text-sm text-muted-foreground mr-2">Showing:</span>

                        {activeType !== 'all' && (
                            <button
                                onClick={() => onTypeChange('all')}
                                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
                            >
                                {activeTypeLabel}
                                <XMarkIcon className="w-3.5 h-3.5" />
                            </button>
                        )}

                        {activeCategory && (
                            <button
                                onClick={() => onCategoryChange(null)}
                                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
                            >
                                {activeCategory}
                                <XMarkIcon className="w-3.5 h-3.5" />
                            </button>
                        )}

                        <button
                            onClick={onClearAll}
                            className="text-xs text-muted-foreground hover:text-foreground underline ml-2 transition-colors"
                        >
                            Clear filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
