'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import ShareButtons from './ShareButtons'
import type { ContentItem } from '@/types/blueprint'

interface ContentSidebarProps {
    content: ContentItem
    tocItems: Array<{ id: string; text: string; level: number }>
    activeTocId: string | null
    onTocClick: (id: string) => void
}

export default function ContentSidebar({ content, tocItems, activeTocId, onTocClick }: ContentSidebarProps) {
    const { author, tags } = content

    return (
        <div className="sticky top-24 space-y-10 hidden lg:block">
            {/* Table of Contents */}
            {tocItems.length >= 3 && (
                <div className="space-y-4">
                    <h4 className="text-xs uppercase tracking-widest text-muted-foreground font-heading font-semibold">
                        In this article
                    </h4>
                    <nav className="flex flex-col space-y-2 border-l border-border/50 pl-4 py-1">
                        {tocItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => onTocClick(item.id)}
                                className={`text-left transition-colors ${item.level === 3 ? 'pl-4 text-xs' : 'text-sm'
                                    } ${activeTocId === item.id
                                        ? 'text-primary font-medium'
                                        : item.level === 3 ? 'text-muted-foreground/60 hover:text-primary' : 'text-muted-foreground hover:text-primary'
                                    }`}
                            >
                                {item.text}
                            </button>
                        ))}
                    </nav>
                </div>
            )}

            {/* Share Section */}
            <div className="space-y-4">
                <h4 className="text-xs uppercase tracking-widest text-muted-foreground font-heading font-semibold">
                    Share
                </h4>
                <ShareButtons title={content.title} />
            </div>

            {/* Author Card */}
            <div className="space-y-4">
                <h4 className="text-xs uppercase tracking-widest text-muted-foreground font-heading font-semibold">
                    Author
                </h4>
                <div className="soft-card p-4 flex items-center gap-4">
                    <div className="shrink-0">
                        {author?.avatar ? (
                            <Image src={author.avatar} alt={author.name} width={48} height={48} className="rounded-full object-cover" />
                        ) : (
                            <div className="w-12 h-12 rounded-full bg-gradient-teal text-primary-foreground flex items-center justify-center font-heading font-bold text-lg">
                                {author?.name?.charAt(0) || 'A'}
                            </div>
                        )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                        <h5 className="font-heading text-sm font-semibold text-foreground truncate leading-tight">{author?.name}</h5>
                        {author?.bio && <p className="text-xs text-muted-foreground line-clamp-2 leading-tight">{author.bio}</p>}
                        {author?.linkedIn && (
                            <a href={author.linkedIn} target="_blank" rel="noopener noreferrer" className="text-accent text-xs hover:underline inline-block">
                                LinkedIn Profile
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* Tags */}
            {tags && tags.length > 0 && (
                <div className="space-y-4">
                    <h4 className="text-xs uppercase tracking-widest text-muted-foreground font-heading font-semibold">
                        Tags
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {tags.map((tag) => (
                            <Link
                                key={tag}
                                href={`/blueprint?tag=${encodeURIComponent(tag)}`}
                                className="text-xs bg-card border border-border rounded-full px-3 py-1 text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                            >
                                {tag}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
