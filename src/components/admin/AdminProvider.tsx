'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { adminApi, getAccessToken, setSessionExpiredHandler, type AdminUser } from '@/lib/admin-api'

interface AdminContextValue {
    user: AdminUser | null
    isLoading: boolean
    login: (email: string, password: string) => Promise<void>
    logout: () => Promise<void>
}

const AdminContext = createContext<AdminContextValue | null>(null)

export function useAdmin(): AdminContextValue {
    const ctx = useContext(AdminContext)
    if (!ctx) throw new Error('useAdmin must be used inside AdminProvider')
    return ctx
}

export default function AdminProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const pathname = usePathname()
    const [user, setUser] = useState<AdminUser | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    // Restore the session once. The token is lost on reload, so refresh first.
    useEffect(() => {
        let cancelled = false
        const restore = async () => {
            try {
                if (getAccessToken() || (await adminApi.auth.refresh())) {
                    const me = await adminApi.auth.me()
                    if (!cancelled) setUser((prev) => prev ?? me)
                }
            } catch {
                // Not signed in
            } finally {
                if (!cancelled) setIsLoading(false)
            }
        }
        restore()
        return () => { cancelled = true }
    }, [])

    useEffect(() => {
        setSessionExpiredHandler(() => setUser(null))
        return () => setSessionExpiredHandler(null)
    }, [])

    useEffect(() => {
        if (!isLoading && !user && pathname !== '/admin/login') router.push('/admin/login')
    }, [isLoading, user, pathname, router])

    const login = useCallback(async (email: string, password: string) => {
        setUser(await adminApi.auth.login(email, password))
        router.push('/admin')
    }, [router])

    const logout = useCallback(async () => {
        try {
            await adminApi.auth.logout()
        } catch {
            // The local session is cleared either way
        }
        setUser(null)
        router.push('/admin/login')
    }, [router])

    const value = useMemo(() => ({ user, isLoading, login, logout }), [user, isLoading, login, logout])

    return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}
