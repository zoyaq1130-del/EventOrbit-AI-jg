import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { ItineraryView } from '@/components/itinerary/itinerary-view'

export const metadata: Metadata = {
  title: 'Itinerary Planner — EventOrbit AI',
  description: 'Your outing timeline with estimated expenses, travel time and total budget.',
}

export default function ItineraryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8">
      <PageHeader
        eyebrow="Smart itinerary"
        title="Your day, perfectly timed."
        description="Reorder, resize or swap stops — travel time, per-person cost and group budget update instantly."
      />
      <ItineraryView />
    </div>
  )
}
