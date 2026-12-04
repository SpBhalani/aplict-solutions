'use client'

import React, { useEffect, useState } from 'react'

export default function SettingsClient() {
    const [siteName, setSiteName] = useState('The Blueprint')
    const [description, setDescription] = useState('Insights on software engineering, digital transformation, AI automation, and technology strategy from the team at Aplict Solutions.')
    const [siteUrl, setSiteUrl] = useState(process.env.NEXT_PUBLIC_SITE_URL ?? '')
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        if (!process.env.NEXT_PUBLIC_SITE_URL) setSiteUrl(window.location.origin)
    }, [])

    const webhook = `${siteUrl.replace(/\/+$/, '')}/api/revalidate`

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(webhook)
            setCopied(true)
        } catch {
            window.prompt('Copy the URL', webhook)
        }
    }

    return (
        <div className="max-w-2xl space-y-6">
            <form onSubmit={(e) => e.preventDefault()} className="soft-card space-y-4 p-6">
                <h2 className="font-heading text-xl font-bold">Site</h2>
                <label className="block space-y-2">
                    <span className="label">Site name</span>
                    <input className="input" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
                </label>
                <label className="block space-y-2">
                    <span className="label">Site description</span>
                    <textarea rows={3} className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
                </label>
                <p className="text-sm text-warning">Saving is not available yet: the backend has no settings endpoint.</p>
                <button type="submit" disabled className="btn btn-primary px-4 py-2 text-sm opacity-50">Save</button>
            </form>

            <section className="soft-card space-y-4 p-6">
                <h2 className="font-heading text-xl font-bold">Revalidation webhook</h2>
                <p className="text-sm text-muted-foreground">
                    Send a POST here to refresh cached public pages. It needs an <code>x-revalidate-secret</code> header matching <code>REVALIDATE_SECRET</code>.
                </p>
                <code className="block break-all rounded-xl border border-border bg-card px-4 py-3 text-sm">{webhook}</code>
                <button type="button" onClick={copy} className="btn btn-outline px-4 py-2 text-sm">{copied ? 'Copied' : 'Copy URL'}</button>
            </section>
        </div>
    )
}
