'use client'

import Image from 'next/image'
import Link from 'next/link'
import { AlertCircle, Check, Clock, MapPin, Plus, Star } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  arrangeByTimeOfDay,
  buildTimeline,
  formatHours,
  formatINR,
  hoursForWindow,
  type Suitability,
} from '@/lib/planner'
import type { Activity } from '@/lib/types'
import { useAppStore } from '@/components/providers/app-store'
import { MatchBadge, SuitabilityBadge } from './badges'

interface Props {
  activity: Activity
  match?: number
  suitability?: Suitability
  reasons?: string[]
  warnings?: string[]
  className?: string
  style?: React.CSSProperties
  compact?: boolean
}

export function ActivityCard({
  activity,
  match,
  suitability,
  reasons,
  warnings,
  className,
  style,
  compact,
}: Props) {
  const { addToItinerary, isInItinerary, removeItem, itinerary, prefs } = useAppStore()
  const added = isInItinerary(activity.id)

  const toggle = () => {
    if (added) {
      const item = itinerary.items.find((i) => i.activityId === activity.id)
      if (item) removeItem(item.uid)
      toast(`Removed ${activity.name}`)
      return
    }

    const simulated = arrangeByTimeOfDay([
      ...itinerary.items,
      { uid: 'preview', activityId: activity.id, duration: activity.duration },
    ])
    const tl = buildTimeline(simulated, itinerary.startTime, prefs.people)
    const groupBudget = prefs.budget * prefs.people
    const maxMinutes = hoursForWindow(prefs) * 60

    if (addToItinerary(activity.id)) {
      if (tl.total > groupBudget) {
        toast.warning(`Added ${activity.name}`, {
          description: `Itinerary is now ${formatINR(tl.total - groupBudget)} over your ${formatINR(groupBudget)} group budget.`,
        })
      } else if (tl.totalMinutes > maxMinutes) {
        toast.warning(`Added ${activity.name}`, {
          description: `Timeline (${formatHours(tl.totalMinutes / 60)}) now exceeds your ${formatHours(hoursForWindow(prefs))} window.`,
        })
      } else {
        toast.success('Added to itinerary', { description: activity.name })
      }
    }
  }

  return (
    <article
      style={style}
      className={cn(
        'theme-fade group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[0_1px_0_0_oklch(0_0_0/0.02)] transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-foreground/5',
        className,
      )}
    >
      <div className={cn('relative overflow-hidden', compact ? 'aspect-[4/3]' : 'aspect-[5/4]')}>
        <Image
          src={activity.image}
          alt={activity.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <span className="rounded-full bg-card/95 px-3 py-1.5 text-xs font-semibold text-foreground backdrop-blur">
            {activity.category}
          </span>
          {match !== undefined && <MatchBadge value={match} />}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden="true" />
              {activity.area}, {activity.city}
            </span>
            <span className="flex items-center gap-1">
              <Star className="size-3.5 fill-current" aria-hidden="true" />
              {activity.rating}
            </span>
          </div>
          <h3 className="text-lg font-bold leading-snug text-balance text-foreground">
            <Link href={`/activity/${activity.id}`} className="hover:underline hover:underline-offset-4">
              {activity.name}
            </Link>
          </h3>
          {!compact && <p className="text-sm leading-relaxed text-muted-foreground">{activity.tagline}</p>}
        </div>

        {reasons && reasons.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Why it matches">
            {reasons.slice(0, 2).map((r) => (
              <li key={r} className="theme-fade rounded-full bg-soft px-2.5 py-1 text-xs font-medium text-soft-foreground">
                {r}
              </li>
            ))}
          </ul>
        )}

        {warnings && warnings.length > 0 && (
          <p className="flex items-start gap-1.5 text-xs font-medium text-[oklch(0.5_0.12_65)]">
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{warnings[0]}</span>
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-xl font-bold text-foreground">
              {formatINR(activity.price)}
              <span className="text-xs font-medium text-muted-foreground"> / person</span>
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="size-3.5" aria-hidden="true" />
              {formatHours(activity.duration)} · {activity.bestTime}
            </span>
          </div>
          {suitability && <SuitabilityBadge value={suitability} />}
        </div>

        {!compact && (
          <div className="flex gap-2">
            <Link
              href={`/activity/${activity.id}`}
              className="theme-fade flex flex-1 items-center justify-center rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              View details
            </Link>
            <button
              type="button"
              onClick={toggle}
              aria-pressed={added}
              className={cn(
                'theme-fade flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors',
                added ? 'bg-soft text-soft-foreground' : 'bg-primary text-primary-foreground hover:opacity-90',
              )}
            >
              {added ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
              {added ? 'Added' : 'Add to itinerary'}
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
