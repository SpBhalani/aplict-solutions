'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAdmin } from '@/components/admin/AdminProvider'
import { ErrorBanner, toMessage } from '@/components/admin/ui'

export default function LoginClient() {
    const router = useRouter()
    const { user, login } = useAdmin()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        if (user) router.replace('/admin')
    }, [user, router])

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setBusy(true)
        try {
            await login(email, password)
        } catch (err) {
            setError(toMessage(err))
            setBusy(false)
        }
    }

    return (
        <main className="hero-bg-minimal flex min-h-screen items-center justify-center px-4 [color-scheme:dark]">
            <div className="hero-static-grid" />
            <div className="hero-grid-circle hero-circle-1"><div className="hero-circle-gradient" /></div>
            <div className="hero-grid-circle hero-circle-2"><div className="hero-circle-gradient" /></div>

            <form onSubmit={submit} className="glass relative z-10 w-full max-w-md space-y-6 rounded-[2rem] p-8">
                <div className="text-center">
                    <h1 className="gradient-text font-heading text-4xl font-bold">Blueprint</h1>
                    <p className="mt-2 text-sm text-muted-foreground">Sign in to the content dashboard</p>
                </div>

                <ErrorBanner message={error} />

                <div className="space-y-2">
                    <label htmlFor="email" className="label">Email</label>
                    <input id="email" type="email" autoComplete="username" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <label htmlFor="password" className="label">Password</label>
                    <input id="password" type="password" autoComplete="current-password" required minLength={8} className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>

                <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
                    {busy ? 'Signing in…' : 'Sign in'}
                </button>
            </form>
        </main>
    )
}
