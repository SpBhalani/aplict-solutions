import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ClockIcon } from '@heroicons/react/24/outline'
import type { ContentItem } from '@/types/blueprint'
import CategoryBadge from './CategoryBadge'

interface ContentCardProps {
  item: ContentItem
  variant?: 'featured' | 'card' | 'compact'
  priority?: boolean
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`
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

function getTypeColorHex(type: string) {
  switch (type) {
    case 'blog':
      return 'var(--color-primary)'
    case 'case-study':
      return 'var(--color-accent)'
    case 'article':
      return 'var(--color-accent-2)'
    case 'research':
      return 'var(--color-secondary)'
    default:
      return 'var(--color-border)'
  }
}

export default function ContentCard({ item, variant = 'card', priority = false }: ContentCardProps) {
  const { slug, title, excerpt, coverImage, type, category, author, publishedAt, readingTime } = item

  const readingText = readingTime ? `${Math.ceil(readingTime)} min read` : 'Quick read'
  const displayDate = formatDate(publishedAt)

  // 1. Compact Variant
  if (variant === 'compact') {
    return (
      <Link href={`/blueprint/${slug}`} className="flex items-center gap-4 group p-2 hover:bg-card/50 rounded-xl transition-colors">
        <div className="shrink-0 w-20 h-20 relative rounded-md overflow-hidden bg-card">
          {coverImage ? (
            <Image
              src={coverImage.url}
              alt={coverImage.alt || title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="80px"
            />
          ) : (
            <div className="w-full h-full" style={{ background: getGradient(type) }} />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <CategoryBadge type={type} size="sm" />
          <h4 className="font-heading text-base text-foreground truncate group-hover:text-primary transition-colors">
            {title}
          </h4>
          <p className="text-xs text-muted-foreground">{displayDate}</p>
        </div>
      </Link>
    )
  }

  // 2. Featured Variant
  if (variant === 'featured') {
    const borderColor = getTypeColorHex(type)
    return (
      <Link
        href={`/blueprint/${slug}`}
        className="group relative flex flex-col justify-end h-full min-h-[400px] rounded-3xl overflow-hidden border border-border hover:border-primary transition-all duration-500 soft-card"
        style={{ borderLeftColor: borderColor, borderLeftWidth: '4px' }}
      >
        <div className="absolute inset-0 bg-card">
          {coverImage ? (
            <Image
              src={coverImage.url}
              alt={coverImage.alt || title}
              fill
              className="object-cover group-hover:scale-[1.02] transition-transform duration-700"
              priority={priority}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 50vw"
            />
          ) : (
            <div className="w-full h-full group-hover:scale-[1.02] transition-transform duration-700" style={{ background: getGradient(type) }} />
          )}
        </div>

        {/* Gradient Overlay */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-background via-background/80 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-6 inset-x-6 flex justify-between items-start z-10">
          <CategoryBadge type={type} category={category} size="md" />
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass text-xs text-foreground font-medium">
            <ClockIcon className="w-4 h-4 text-muted-foreground" />
            {readingText}
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 p-6 md:p-8 space-y-4">
          <div className="space-y-2">
            <h3 className="font-heading text-2xl md:text-3xl text-foreground font-bold leading-tight group-hover:text-primary transition-colors line-clamp-3">
              {title}
            </h3>
            <p className="text-muted-foreground line-clamp-2 md:text-lg">
              {excerpt}
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            {author?.avatar ? (
              <Image src={author.avatar} alt={author.name} width={32} height={32} className="rounded-full" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold font-heading">
                {author?.name?.charAt(0) || 'A'}
              </div>
            )}
            <div className="text-sm">
              <span className="font-medium text-foreground">{author?.name}</span>
              <span className="text-muted-foreground mx-2">•</span>
              <span className="text-muted-foreground">{displayDate}</span>
            </div>
          </div>
        </div>
      </Link>
    )
  }

  // 3. Card Variant (Default)
  return (
    <Link href={`/blueprint/${slug}`} className="group flex flex-col h-full soft-card hover:border-primary transition-all duration-300 overflow-hidden">
      <div className="relative aspect-video w-full bg-card overflow-hidden">
        {coverImage ? (
          <Image
            src={coverImage.url}
            alt={coverImage.alt || title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full group-hover:scale-105 transition-transform duration-500" style={{ background: getGradient(type) }} />
        )}
      </div>

      <div className="flex flex-col flex-1 p-6 space-y-4">
        <div className="flex gap-2 items-start justify-between">
          <CategoryBadge type={type} category={category} size="sm" />
        </div>

        <div className="space-y-2 flex-1">
          <h3 className="font-heading text-xl text-foreground font-bold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
            {title}
          </h3>
          <p className="text-muted-foreground font-sans text-sm line-clamp-3 leading-relaxed">
            {excerpt}
          </p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
          <div className="flex items-center gap-2">
            {author?.avatar ? (
              <div className="relative w-6 h-6 rounded-full overflow-hidden">
                <Image src={author.avatar} alt={author.name} fill className="object-cover" />
              </div>
            ) : (
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold font-heading">
                {author?.name?.charAt(0) || 'A'}
              </div>
            )}
            <span className="text-sm font-medium text-foreground text-ellipsis whitespace-nowrap overflow-hidden max-w-[120px]">
              {author?.name}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{displayDate}</span>
            <span>•</span>
            <span className="flex items-center gap-1 shrink-0">
              <ClockIcon className="w-3 h-3" />
              {readingText}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
