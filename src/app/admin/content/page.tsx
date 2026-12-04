import type { Metadata } from 'next'
import ContentListClient from './ContentListClient'

export const metadata: Metadata = { title: 'Content | Blueprint Admin' }

export default function ContentPage() {
    return <ContentListClient />
}
