import { ContentType } from '@/types/blueprint'
import React from 'react'

interface CategoryBadgeProps {
    type?: ContentType
    category?: string
    color?: string
    size?: 'sm' | 'md'
}

export default function CategoryBadge({ type, category, color, size = 'sm' }: CategoryBadgeProps) {
    const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'

    if (category && color) {
        return (
            <span
                className={`inline-block rounded-full border ${sizeClasses} whitespace-nowrap`}
                style={{
                    backgroundColor: `${color}33`, // 20% opacity
                    color: color,
                    borderColor: `${color}4D`, // 30% opacity
                }}
            >
                {category}
            </span>
        )
    }

    // Fallback to type badge
    if (!type) return null

    let typeClasses = ''
    let typeLabel = ''

    switch (type) {
        case 'blog':
            typeClasses = 'bg-primary/20 text-primary border border-primary/30'
            typeLabel = 'Blog'
            break
        case 'case-study':
            typeClasses = 'bg-accent/20 text-accent border border-accent/30'
            typeLabel = 'Case Study'
            break
        case 'article':
            typeClasses = 'bg-accent-2/20 text-accent-2 border border-accent-2/30'
            typeLabel = 'Article'
            break
        case 'research':
            typeClasses = 'bg-secondary text-forest-mint border border-border'
            typeLabel = 'Research'
            break
    }

    return (
        <span className={`inline-block rounded-full whitespace-nowrap ${sizeClasses} ${typeClasses}`}>
            {typeLabel}
        </span>
    )
}
