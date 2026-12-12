import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ACTIVITIES, getActivity } from '@/lib/data'
import { ActivityDetail } from '@/components/activity/activity-detail'

export function generateStaticParams() {
  return ACTIVITIES.map((a) => ({ id: a.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const a = getActivity(id)
  return a ? { title: `${a.name} — EventOrbit AI`, description: a.tagline } : { title: 'Experience not found — EventOrbit AI' }
}

export default async function ActivityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const activity = getActivity(id)
  if (!activity) notFound()
  return <ActivityDetail activity={activity} />
}
