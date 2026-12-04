import type { Metadata } from 'next'
import ContentEditorClient from '@/components/admin/ContentEditorClient'

export const metadata: Metadata = { title: 'Edit content | Blueprint Admin' }

export default async function EditContentPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    return <ContentEditorClient key={id} id={id} />
}
