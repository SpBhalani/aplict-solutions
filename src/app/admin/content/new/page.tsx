import type { Metadata } from 'next'
import ContentEditorClient from '@/components/admin/ContentEditorClient'

export const metadata: Metadata = { title: 'New content | Blueprint Admin' }

export default function NewContentPage() {
    return <ContentEditorClient />
}
