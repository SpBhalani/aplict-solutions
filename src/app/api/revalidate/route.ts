import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    // Verify the secret to prevent unauthorized revalidation
    const secret = request.headers.get('x-revalidate-secret')

    if (secret !== process.env.REVALIDATE_SECRET) {
        return NextResponse.json(
            { success: false, message: 'Invalid secret' },
            { status: 401 }
        )
    }

    try {
        const body = await request.json()
        const paths: string[] = body.paths || ['/blueprint', '/']

        // Revalidate each path
        paths.forEach((path: string) => revalidatePath(path))

        return NextResponse.json({
            success: true,
            revalidated: paths,
            timestamp: new Date().toISOString(),
        })
    } catch {
        return NextResponse.json(
            { success: false, message: 'Revalidation failed' },
            { status: 500 }
        )
    }
}
