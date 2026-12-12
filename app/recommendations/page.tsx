import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { RecommendationsView } from '@/components/recommendations/recommendations-view'

export const metadata: Metadata = {
  title: 'Recommendations — EventOrbit AI',
  description: 'Experiences ranked for your mood, budget, people and time.',
}

export default function RecommendationsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8">
      <PageHeader
        eyebrow="Picked for you"
        title="Experiences in your orbit."
        description="Ranked by how well each one fits your group, mood, interests, budget and time."
      />
      <RecommendationsView />
    </div>
  )
}
