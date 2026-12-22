'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('EventOrbit runtime error:', error)
  }, [error])

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-7" aria-hidden="true" />
      </span>
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Something went off orbit</h1>
      <p className="text-base leading-relaxed text-muted-foreground">
        We hit an unexpected issue while loading this page. Your saved preferences and plans are safe on this device.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </button>
        <Link href="/" className="rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted">
          Back home
        </Link>
      </div>
    </div>
  )
}
