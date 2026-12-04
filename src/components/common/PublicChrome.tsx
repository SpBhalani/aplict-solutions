'use client'

import React from 'react'
import { usePathname } from 'next/navigation'

// Hides the public header and footer on admin routes, which have their own shell
export default function PublicChrome({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    if (pathname === '/admin' || pathname?.startsWith('/admin/')) return null
    return <>{children}</>
}
