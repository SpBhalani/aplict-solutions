import type { Metadata } from 'next'
import CategoriesClient from '@/components/admin/CategoriesClient'

export const metadata: Metadata = { title: 'Categories | Blueprint Admin' }

export default function CategoriesPage() {
    return <CategoriesClient />
}
