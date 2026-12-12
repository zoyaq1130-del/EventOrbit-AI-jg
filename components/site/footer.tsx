import Link from 'next/link'
import { Logo } from './logo'

export function Footer() {
  return (
    <footer className="theme-fade mt-24 border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Personalised outings across Mumbai, Delhi, Bengaluru, Goa and Jaipur — planned around your mood, budget and people.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium">
          <Link href="/explore" className="text-muted-foreground hover:text-foreground">Plan an outing</Link>
          <Link href="/recommendations" className="text-muted-foreground hover:text-foreground">Recommendations</Link>
          <Link href="/itinerary" className="text-muted-foreground hover:text-foreground">Itinerary</Link>
          <Link href="/plans" className="text-muted-foreground hover:text-foreground">My Plans</Link>
        </nav>
      </div>
    </footer>
  )
}
