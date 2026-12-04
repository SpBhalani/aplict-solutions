import { NextResponse } from 'next/server'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

export async function GET() {
    try {
        const res = await fetch(`${API_URL}/api/seo/rss`, {
            next: { revalidate: 3600 }
        })

        if (!res.ok) {
            return new NextResponse('RSS feed unavailable', {
                status: 503
            })
        }

        const xml = await res.text()

        return new NextResponse(xml, {
            status: 200,
            headers: {
                'Content-Type': 'application/rss+xml; charset=utf-8',
                'Cache-Control': 'public, max-age=3600, s-maxage=3600',
            },
        })
    } catch {
        return new NextResponse('RSS feed unavailable', {
            status: 503
        })
    }
}
