import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getActivity } from '@/lib/data'
import { ActivityCard } from '@/components/experience/activity-card'

const PICKS = ['goa-beach-dinner', 'blr-nandi-sunrise', 'del-chandni-food', 'jai-desert-camp', 'mum-sunset-sail', 'goa-scuba']

export function TrendingExperiences() {
  const activities = PICKS.map(getActivity).filter((a) => a !== undefined)
  return (
    <section className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16 md:px-8" aria-labelledby="trending-heading">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold tracking-wider text-primary uppercase">Trending this week</p>
          <h2 id="trending-heading" className="text-3xl font-extrabold tracking-tight text-balance text-foreground md:text-5xl">
            Experiences people can&apos;t stop booking
          </h2>
        </div>
        <Link href="/explore" className="inline-flex items-center gap-2 text-base font-semibold text-foreground hover:underline hover:underline-offset-4">
          Personalise for me
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {activities.map((a, i) => (
          <ActivityCard key={a.id} activity={a} className="animate-rise" style={{ animationDelay: `${i * 60}ms` }} />
        ))}
      </div>
    </section>
  )
}
