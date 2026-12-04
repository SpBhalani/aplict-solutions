'use client'

import React, { useState, useEffect } from 'react'
import { LinkIcon } from '@heroicons/react/24/outline'

interface ShareButtonsProps {
    title: string
    url?: string
}

export default function ShareButtons({ title, url }: ShareButtonsProps) {
    const [copied, setCopied] = useState(false)
    const [currentUrl, setCurrentUrl] = useState('')

    useEffect(() => {
        setCurrentUrl(url || window.location.href)
    }, [url])

    const handleCopy = async () => {
        if (!currentUrl) return
        try {
            await navigator.clipboard.writeText(currentUrl)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy', err)
        }
    }

    const encodedUrl = encodeURIComponent(currentUrl)
    const encodedTitle = encodeURIComponent(title)

    return (
        <div className="flex items-center gap-3">
            <button
                onClick={handleCopy}
                className="flex items-center justify-center w-10 h-10 rounded-full border border-border hover:border-primary hover:text-primary transition-colors bg-card"
                title="Copy link"
            >
                <LinkIcon className="w-4 h-4" />
            </button>
            <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-10 h-10 rounded-full bg-secondary text-foreground hover:opacity-90 transition-opacity font-bold"
                title="Share on LinkedIn"
            >
                in
            </a>
            <a
                href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-10 h-10 rounded-full bg-card border border-border hover:border-primary transition-colors text-foreground font-bold"
                title="Share on X"
            >
                𝕏
            </a>
            {copied && <span className="text-xs text-primary font-medium fade-in-up">Copied!</span>}
        </div>
    )
}
