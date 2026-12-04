import type { Metadata } from 'next'
import DashboardClient from './DashboardClient'

export const metadata: Metadata = { title: 'Dashboard | Blueprint Admin' }

export default function DashboardPage() {
    return <DashboardClient />
}
