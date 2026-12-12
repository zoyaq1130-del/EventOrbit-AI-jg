import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { PlansView } from '@/components/plans/plans-view'

export const metadata: Metadata = {
  title: 'My Plans — EventOrbit AI',
  description: 'Your saved outing itineraries with activities and total estimated budget.',
}

export default function PlansPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8">
      <PageHeader eyebrow="My plans" title="Saved outings." description="Every itinerary you’ve saved, ready to revisit or tweak." />
      <PlansView />
    </div>
  )
}
