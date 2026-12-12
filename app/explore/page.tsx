import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { PreferenceForm } from '@/components/explore/preference-form'

export const metadata: Metadata = {
  title: 'Explore — EventOrbit AI',
  description: 'Tell EventOrbit AI who you are with, your budget, mood and time — and get experiences matched to you.',
}

export default function ExplorePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8">
      <PageHeader
        eyebrow="Plan an outing"
        title="Tell us about your perfect day."
        description="A few taps and EventOrbit tunes every recommendation to your people, pocket and pace."
      />
      <PreferenceForm />
    </div>
  )
}
