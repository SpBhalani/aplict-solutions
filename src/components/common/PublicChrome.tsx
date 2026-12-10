'use client'

import React from 'react'
import { usePathname } from 'next/navigation'

// Hides the site header and footer on pages that bring their own (the OmniVoice landing page)
export default function PublicChrome({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    if (pathname === '/omnivoice') return null
    return <>{children}</>
}
