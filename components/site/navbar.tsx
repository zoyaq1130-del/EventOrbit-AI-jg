'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { CalendarRange, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/components/providers/app-store'
import { Logo } from './logo'

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/explore', label: 'Explore' },
  { href: '/plans', label: 'My Plans' },
]

export function Navbar() {
  const pathname = usePathname()
  const { itinerary, hydrated } = useAppStore()
  const [open, setOpen] = useState(false)
  const count = hydrated ? itinerary.items.length : 0

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  const isActive = (href: string) =>
    href === '/'
      ? pathname === '/'
      : pathname.startsWith(href) || (href === '/explore' && (pathname.startsWith('/recommendations') || pathname.startsWith('/activity')))

  return (
    <header className="theme-fade sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1.5 px-2.5 sm:gap-4 sm:px-4 md:h-20 md:px-8" aria-label="Main">
        <Link href="/" className="min-w-0 rounded-full focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none" aria-label="EventOrbit AI home">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-1 rounded-full border border-border bg-card/70 p-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isActive(l.href) ? 'page' : undefined}
                className={cn(
                  'theme-fade block rounded-full px-5 py-2 text-sm font-medium transition-colors',
                  isActive(l.href)
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/itinerary"
            aria-current={pathname.startsWith('/itinerary') ? 'page' : undefined}
            className={cn(
              'theme-fade relative flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-sm font-medium transition-colors sm:gap-2 sm:px-4 sm:py-2',
              pathname.startsWith('/itinerary')
                ? 'border-primary bg-soft text-soft-foreground'
                : 'border-border bg-card text-foreground hover:border-foreground/30',
            )}
          >
            <CalendarRange className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Itinerary</span>
            <span
              className={cn(
                'theme-fade flex size-5 items-center justify-center rounded-full font-mono text-[11px] font-semibold',
                count > 0 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
              )}
            >
              {count}
              <span className="sr-only"> activities in itinerary</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="flex size-9 items-center justify-center rounded-full border border-border bg-card sm:size-10 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-nav" className="animate-in fade-in slide-in-from-top-2 border-t border-border bg-background md:hidden">
          <ul className="flex flex-col gap-1 p-4">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(l.href) ? 'page' : undefined}
                  className={cn(
                    'block rounded-2xl px-4 py-3 text-base font-medium',
                    isActive(l.href) ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted',
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  )
}
