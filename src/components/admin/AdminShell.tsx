'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    ArrowLeftIcon,
    ArrowRightStartOnRectangleIcon,
    Bars3Icon,
    Cog6ToothIcon,
    DocumentTextIcon,
    PhotoIcon,
    Squares2X2Icon,
    TagIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline'
import { useAdmin } from './AdminProvider'

const NAV = [
    { href: '/admin', label: 'Dashboard', icon: Squares2X2Icon },
    { href: '/admin/content', label: 'Content', icon: DocumentTextIcon },
    { href: '/admin/media', label: 'Media', icon: PhotoIcon },
    { href: '/admin/categories', label: 'Categories', icon: TagIcon },
    { href: '/admin/settings', label: 'Settings', icon: Cog6ToothIcon },
    { href: '/', label: 'Back to Site', icon: ArrowLeftIcon },
]

const isActive = (pathname: string, href: string) =>
    href === '/admin' ? pathname === href : href !== '/' && pathname.startsWith(href)

function crumbs(pathname: string) {
    const parts = pathname.split('/').filter(Boolean)
    return parts.flatMap((part, i) => {
        // A record id is not meaningful on its own
        if (/^[a-f0-9]{24}$/i.test(part)) return []
        const label = part === 'admin' ? 'Dashboard' : part.charAt(0).toUpperCase() + part.slice(1)
        return [{ label, href: `/${parts.slice(0, i + 1).join('/')}`, last: i === parts.length - 1 }]
    })
}

function pageTitle(pathname: string) {
    if (pathname === '/admin/content/new') return 'New Content'
    if (pathname.endsWith('/edit')) return 'Edit Content'
    return crumbs(pathname).at(-1)?.label ?? 'Dashboard'
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const { user, isLoading, logout } = useAdmin()
    const [open, setOpen] = useState(false)

    useEffect(() => setOpen(false), [pathname])

    // The login page renders without the shell
    if (pathname === '/admin/login') return <>{children}</>

    if (isLoading || !user) {
        return (
            <div className="flex min-h-screen items-center justify-center" role="status">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-border border-t-primary" />
                <span className="sr-only">Checking your session</span>
            </div>
        )
    }

    const displayName = user.name || user.role.replace('-', ' ')
    const initials = displayName.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    // Labels show in the mobile drawer and on desktop, and collapse to icons on tablet
    const collapsible = 'md:hidden lg:inline'

    return (
        <div className="min-h-screen bg-background text-foreground [color-scheme:dark]">
            {open && (
                <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setOpen(false)} />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-background transition-all duration-200 md:visible md:w-16 md:translate-x-0 lg:w-64 ${open ? 'translate-x-0' : 'invisible -translate-x-full'}`}
            >
                <div className="flex h-16 items-center justify-between px-5 md:justify-center md:px-0 lg:justify-start lg:px-5">
                    <Link href="/admin" className="font-heading text-2xl font-bold">
                        <span className={`gradient-text ${collapsible}`}>Blueprint</span>
                        <span className="gradient-text hidden md:inline lg:hidden">B</span>
                    </Link>
                    <button type="button" aria-label="Close menu" className="md:hidden" onClick={() => setOpen(false)}>
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 py-4 pr-3 md:pr-0 lg:pr-3">
                    {NAV.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            aria-label={label}
                            aria-current={isActive(pathname, href) ? 'page' : undefined}
                            className={`group relative flex items-center gap-3 rounded-r-xl border-l-2 px-5 py-3 text-sm font-medium transition-all duration-200 ${isActive(pathname, href)
                                ? 'border-sea-teal bg-sea-teal/20 text-sea-teal'
                                : 'border-transparent text-muted-foreground hover:bg-lapis-blue/30 hover:text-foreground'}`}
                        >
                            <Icon className="h-5 w-5 shrink-0" />
                            <span className={collapsible}>{label}</span>
                            <span role="tooltip" className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded-lg border border-border bg-pearl-black px-3 py-1 text-xs text-foreground md:group-hover:block lg:!hidden">
                                {label}
                            </span>
                        </Link>
                    ))}
                </nav>

                <div className="border-t border-border p-4 md:px-2 lg:px-4">
                    <div className={`mb-3 ${collapsible}`}>
                        <p className="truncate text-sm font-bold capitalize">{displayName}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email || user.role}</p>
                    </div>
                    <button type="button" onClick={logout} aria-label="Log out" className="btn btn-outline flex w-full items-center justify-center gap-2 px-3 py-2 text-sm lg:mt-2">
                        <ArrowRightStartOnRectangleIcon className="h-4 w-4" />
                        <span className={collapsible}>Log out</span>
                    </button>
                </div>
            </aside>

            <div className="md:pl-16 lg:pl-64">
                <header className="glass sticky top-0 z-20 flex h-16 items-center gap-4 border-x-0 border-t-0 px-4 sm:px-6">
                    <button type="button" aria-label="Open menu" aria-expanded={open} className="md:hidden" onClick={() => setOpen(true)}>
                        <Bars3Icon className="h-6 w-6" />
                    </button>
                    <div className="min-w-0 flex-1">
                        <h1 className="truncate font-heading text-lg font-bold">{pageTitle(pathname)}</h1>
                        <nav aria-label="Breadcrumb" className="flex gap-1 truncate text-xs text-muted-foreground">
                            {crumbs(pathname).map((c, i) => (
                                <span key={c.href} className="flex gap-1">
                                    {i > 0 && <span>/</span>}
                                    {c.last || c.label === 'Edit' ? <span>{c.label}</span> : <Link href={c.href} className="hover:text-foreground">{c.label}</Link>}
                                </span>
                            ))}
                        </nav>
                    </div>
                    <span title={displayName} className="flex h-9 w-9 items-center justify-center rounded-full bg-sea-teal/20 text-xs font-bold text-sea-teal">
                        {initials}
                    </span>
                    <button type="button" onClick={logout} aria-label="Log out" title="Log out" className="text-muted-foreground transition-all duration-200 hover:text-foreground">
                        <ArrowRightStartOnRectangleIcon className="h-5 w-5" />
                    </button>
                </header>
                <main className="p-4 sm:p-6 lg:p-8">{children}</main>
            </div>
        </div>
    )
}
