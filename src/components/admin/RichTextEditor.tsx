'use client'

import React from 'react'
import { EditorContent, useEditorState, type Editor } from '@tiptap/react'

interface Tool {
    label: string
    title: string
    run: (editor: Editor) => void
    active?: (editor: Editor) => boolean
    disabled?: (editor: Editor) => boolean
}

const isWebUrl = (value: string) => /^(https?:\/\/|mailto:|\/)/i.test(value)

function setLink(editor: Editor) {
    const url = window.prompt('Link URL (leave empty to remove)', editor.getAttributes('link').href ?? 'https://')
    if (url === null) return
    const chain = editor.chain().focus().extendMarkRange('link')
    if (!url.trim()) chain.unsetLink().run()
    else if (isWebUrl(url.trim())) chain.setLink({ href: url.trim() }).run()
    else window.alert('Links must start with http://, https://, mailto: or /')
}

function addImage(editor: Editor) {
    const src = window.prompt('Image URL', 'https://')?.trim()
    if (!src) return
    if (!/^https?:\/\//i.test(src)) {
        window.alert('Image URLs must start with http:// or https://')
        return
    }
    const alt = window.prompt('Alt text (describes the image)', '')?.trim() ?? ''
    editor.chain().focus().setImage({ src, alt }).run()
}

const heading = (level: 1 | 2 | 3): Tool => ({
    label: `H${level}`,
    title: `Heading ${level}`,
    run: (e) => e.chain().focus().toggleHeading({ level }).run(),
    active: (e) => e.isActive('heading', { level }),
})

const GROUPS: Tool[][] = [
    [
        { label: 'B', title: 'Bold', run: (e) => e.chain().focus().toggleBold().run(), active: (e) => e.isActive('bold') },
        { label: 'I', title: 'Italic', run: (e) => e.chain().focus().toggleItalic().run(), active: (e) => e.isActive('italic') },
        { label: 'U', title: 'Underline', run: (e) => e.chain().focus().toggleUnderline().run(), active: (e) => e.isActive('underline') },
        { label: 'S', title: 'Strikethrough', run: (e) => e.chain().focus().toggleStrike().run(), active: (e) => e.isActive('strike') },
    ],
    [heading(1), heading(2), heading(3)],
    [
        { label: 'Quote', title: 'Quote', run: (e) => e.chain().focus().toggleBlockquote().run(), active: (e) => e.isActive('blockquote') },
        { label: 'Code', title: 'Code block', run: (e) => e.chain().focus().toggleCodeBlock().run(), active: (e) => e.isActive('codeBlock') },
        { label: 'Link', title: 'Link', run: setLink, active: (e) => e.isActive('link') },
        { label: 'Image', title: 'Image', run: addImage },
    ],
    [
        { label: 'UL', title: 'Bullet list', run: (e) => e.chain().focus().toggleBulletList().run(), active: (e) => e.isActive('bulletList') },
        { label: 'OL', title: 'Numbered list', run: (e) => e.chain().focus().toggleOrderedList().run(), active: (e) => e.isActive('orderedList') },
    ],
    [
        { label: 'Undo', title: 'Undo', run: (e) => e.chain().focus().undo().run(), disabled: (e) => !e.can().undo() },
        { label: 'Redo', title: 'Redo', run: (e) => e.chain().focus().redo().run(), disabled: (e) => !e.can().redo() },
    ],
]

function Toolbar({ editor }: { editor: Editor }) {
    const state = useEditorState({
        editor,
        selector: ({ editor: e }) => GROUPS.map((group) => group.map((tool) => ({
            active: tool.active?.(e) ?? false,
            disabled: tool.disabled?.(e) ?? false,
        }))),
    })

    return (
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-x-4 gap-y-2 border-b border-border p-3">
            {GROUPS.map((group, g) => (
                <div key={g} className="flex flex-wrap gap-1">
                    {group.map((tool, t) => (
                        <button
                            key={tool.title}
                            type="button"
                            title={tool.title}
                            aria-label={tool.title}
                            aria-pressed={tool.active ? state[g][t].active : undefined}
                            disabled={state[g][t].disabled}
                            onClick={() => tool.run(editor)}
                            className={`btn btn-outline px-3 py-1 text-xs disabled:opacity-40 ${state[g][t].active ? 'bg-sea-teal/20 text-sea-teal' : ''}`}
                        >
                            {tool.label}
                        </button>
                    ))}
                </div>
            ))}
        </div>
    )
}

export default function RichTextEditor({ editor }: { editor: Editor | null }) {
    if (!editor) return <div className="h-[460px] animate-pulse rounded-[2rem] bg-card" />
    return (
        <div className="soft-card overflow-hidden">
            <Toolbar editor={editor} />
            <EditorContent editor={editor} />
        </div>
    )
}
