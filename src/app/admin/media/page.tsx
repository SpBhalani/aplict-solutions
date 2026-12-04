import type { Metadata } from 'next'
import MediaLibraryClient from '@/components/admin/MediaLibraryClient'

export const metadata: Metadata = { title: 'Media | Blueprint Admin' }

export default function MediaPage() {
    return <MediaLibraryClient />
}
