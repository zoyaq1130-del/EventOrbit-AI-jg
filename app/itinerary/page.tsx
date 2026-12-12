import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { ItineraryView } from '@/components/itinerary/itinerary-view'

export const metadata: Metadata = {
  title: 'AI Itinerary — EventOrbit AI',
  description: 'Your outing timeline with estimated expenses, travel time and total budget.',
}

export default function ItineraryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8">
      <PageHeader
        eyebrow="AI itinerary"
        title="Your day, perfectly timed."
        description="Reorder, resize or remove stops — times, travel and budget update instantly."
      />
      <ItineraryView />
    </div>
  )
}
