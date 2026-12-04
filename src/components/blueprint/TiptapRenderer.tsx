import React from 'react'
import Image from 'next/image'
import type { TiptapContent, TiptapNode } from '@/types/blueprint'

interface TiptapRendererProps {
    content?: TiptapContent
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

function renderMarks(node: TiptapNode, children: React.ReactNode): React.ReactNode {
    if (!node.marks) return children

    return node.marks.reduce((acc, mark) => {
        switch (mark.type) {
            case 'bold':
                return <strong key={mark.type}>{acc}</strong>
            case 'italic':
                return <em key={mark.type}>{acc}</em>
            case 'underline':
                return <span key={mark.type} className="underline">{acc}</span>
            case 'strike':
                return <span key={mark.type} className="line-through text-muted-foreground">{acc}</span>
            case 'code':
                return <code key={mark.type} className="bg-card px-2 py-0.5 rounded text-accent font-mono text-sm border border-border">{acc}</code>
            case 'link':
                const target = mark.attrs?.target || '_self'
                const rel = target === '_blank' ? 'noopener noreferrer' : undefined
                return (
                    <a key={mark.type} href={mark.attrs?.href as string} target={target as string} rel={rel} className="text-primary underline hover:text-accent transition-colors">
                        {acc}
                    </a>
                )
            default:
                return acc
        }
    }, children)
}

function renderNode(node: TiptapNode, index: number): React.ReactNode {
    if (node.type === 'text') {
        return renderMarks(node, <React.Fragment key={index}>{node.text}</React.Fragment>)
    }

    const children = node.content?.map((child, i) => renderNode(child, i)) || null

    switch (node.type) {
        case 'doc':
            return <article id="article-content" className="prose-styles fade-in-up space-y-6" key={index}>{children}</article>
        case 'paragraph':
            return <p className="font-sans text-foreground leading-relaxed text-lg" key={index}>{children}</p>
        case 'heading':
            const level = node.attrs?.level as number
            const text = extractText(node)
            const id = slugifyHeading(text)
            if (level === 1) {
                return <h1 key={index} id={id} className="font-heading text-4xl font-bold mt-12 mb-6 text-foreground">{children}</h1>
            }
            if (level === 2) {
                return <h2 key={index} id={id} className="font-heading text-3xl font-semibold mt-12 mb-4 text-foreground scroll-mt-24">{children}</h2>
            }
            if (level === 3) {
                return <h3 key={index} id={id} className="font-heading text-2xl font-semibold mt-10 mb-3 text-foreground scroll-mt-24">{children}</h3>
            }
            return <h4 key={index} id={id} className="font-heading text-xl font-medium mt-8 mb-2 text-foreground scroll-mt-24">{children}</h4>
        case 'blockquote':
            return (
                <blockquote key={index} className="border-l-4 border-primary pl-6 py-4 my-8 font-serif italic text-xl md:text-2xl text-forest-mint bg-card/50 rounded-r-lg">
                    {children}
                </blockquote>
            )
        case 'bulletList':
            return <ul key={index} className="list-disc pl-6 my-6 space-y-2">{children}</ul>
        case 'orderedList':
            return <ol key={index} className="list-decimal pl-6 my-6 space-y-2">{children}</ol>
        case 'listItem':
            return <li key={index} className="font-sans text-foreground text-lg ml-2">{children}</li>
        case 'codeBlock':
            const language = node.attrs?.language as string
            return (
                <div key={index} className="relative group my-8">
                    {language && (
                        <div className="absolute top-0 right-0 px-3 py-1 text-xs font-mono text-muted-foreground bg-border rounded-bl-lg rounded-tr-lg">
                            {language}
                        </div>
                    )}
                    <pre className="bg-card border border-border rounded-lg p-6 overflow-x-auto">
                        <code className="font-mono text-sm text-accent leading-relaxed block min-w-full" data-language={language}>
                            {children}
                        </code>
                    </pre>
                </div>
            )
        case 'hardBreak':
            return <br key={index} />
        case 'horizontalRule':
            return <hr key={index} className="border-border my-12" />
        case 'image':
            const src = node.attrs?.src as string
            const alt = (node.attrs?.alt as string) || ''
            const title = node.attrs?.title as string
            if (!src) return null

            const isExternal = src.startsWith('http') && !src.includes('aplictsolutions.com')

            return (
                <div key={index} className="my-10 space-y-3">
                    {isExternal ? (
                        <img src={src} alt={alt} title={title} className="rounded-xl w-full object-cover shadow-sm border border-border/50 bg-card" />
                    ) : (
                        <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-sm border border-border/50 bg-card">
                            {/* Note: since we don't know exact dimensions, layout fill is used with aspect-video */}
                            <Image src={src} alt={alt} title={title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 800px" />
                        </div>
                    )}
                    {alt && <p className="text-sm text-center text-muted-foreground italic font-sans">{alt}</p>}
                </div>
            )
        default:
            return children
    }
}

export default function TiptapRenderer({ content }: TiptapRendererProps) {
    if (!content || !content.content) return null

    return (
        <div className="tiptap-renderer w-full max-w-none">
            {renderNode(content, 0)}
        </div>
    )
}
