import Link from 'next/link'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-soft text-soft-foreground">
        <Compass className="size-7" aria-hidden="true" />
      </span>
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Experience not found</h1>
      <p className="text-base leading-relaxed text-muted-foreground">
        That page or activity isn&apos;t in our catalog. Explore our curated outings across 5 Indian cities instead.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/explore" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
          Plan an outing
        </Link>
        <Link href="/recommendations" className="rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted">
          Browse recommendations
        </Link>
      </div>
    </div>
  )
}
