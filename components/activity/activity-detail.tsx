'use client'

import Image from 'next/image'
import Link from 'next/link'
import { AlertCircle, ArrowLeft, CalendarRange, Check, Clock, MapPin, Plus, Star, Sunrise, Users } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  arrangeByTimeOfDay,
  budgetSuitability,
  buildTimeline,
  formatHours,
  formatINR,
  hoursForWindow,
  recommend,
} from '@/lib/planner'
import type { Activity } from '@/lib/types'
import { useAppStore } from '@/components/providers/app-store'
import { MatchBadge, SuitabilityBadge } from '@/components/experience/badges'
import { ActivityCard } from '@/components/experience/activity-card'

export function ActivityDetail({ activity }: { activity: Activity }) {
  const { prefs, itinerary, addToItinerary, isInItinerary, hydrated } = useAppStore()
  const added = hydrated && isInItinerary(activity.id)
  const people = hydrated ? prefs.people : 2
  const suitability = budgetSuitability(activity.price, prefs.budget)

  const cityRanked = recommend({ ...prefs, city: activity.city })
  const selfRec = cityRanked.find((r) => r.activity.id === activity.id)
  const similar = cityRanked
    .filter((r) => r.activity.id !== activity.id)
    .sort((a, b) => {
      const aCat = Number(a.activity.category === activity.category)
      const bCat = Number(b.activity.category === activity.category)
      if (aCat !== bCat) return bCat - aCat
      return b.match - a.match
    })
    .slice(0, 3)

  const add = () => {
    const simulated = arrangeByTimeOfDay([
      ...itinerary.items,
      { uid: 'preview', activityId: activity.id, duration: activity.duration },
    ])
    const tl = buildTimeline(simulated, itinerary.startTime, prefs.people)
    const groupBudget = prefs.budget * prefs.people
    const maxMinutes = hoursForWindow(prefs) * 60

    if (addToItinerary(activity.id)) {
      if (tl.total > groupBudget) {
        toast.warning('Added to itinerary', {
          description: `Group total is now ${formatINR(tl.total - groupBudget)} over your ${formatINR(groupBudget)} budget.`,
        })
      } else if (tl.totalMinutes > maxMinutes) {
        toast.warning('Added to itinerary', {
          description: `Total duration (${formatHours(tl.totalMinutes / 60)}) exceeds your ${formatHours(hoursForWindow(prefs))} window.`,
        })
      } else {
        toast.success('Added to itinerary', { description: activity.name })
      }
    }
  }

  return (
    <div className="flex flex-col gap-16">
      <section className="relative">
        <div className="relative h-[58vh] min-h-[420px] w-full overflow-hidden md:h-[70vh]">
          <Image src={activity.image} alt={activity.name} fill priority sizes="100vw" className="animate-in fade-in zoom-in-105 object-cover duration-1000" />
          <span className="absolute inset-0 bg-gradient-to-t from-[oklch(0.15_0.02_260/0.85)] via-[oklch(0.15_0.02_260/0.2)] to-[oklch(0.15_0.02_260/0.3)]" />
          <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-between px-4 py-6 md:px-8 md:py-10">
            <Link
              href="/recommendations"
              className="flex items-center gap-2 self-start rounded-full bg-card/90 px-4 py-2 text-sm font-semibold text-foreground backdrop-blur hover:bg-card"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to recommendations
            </Link>
            <div className="animate-rise flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="theme-fade rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">{activity.category}</span>
                <span className="flex items-center gap-1 rounded-full bg-card/90 px-3 py-1.5 text-xs font-semibold text-foreground">
                  <Star className="size-3.5 fill-current" aria-hidden="true" />
                  {activity.rating} · {activity.reviews.toLocaleString('en-IN')} reviews
                </span>
                {hydrated && selfRec && <MatchBadge value={selfRec.match} />}
              </div>
              <h1 className="max-w-4xl text-4xl leading-[1.05] font-extrabold tracking-tight text-balance text-[oklch(0.99_0_0)] md:text-7xl">
                {activity.name}
              </h1>
              <p className="flex items-center gap-2 text-base font-medium text-[oklch(0.99_0_0/0.85)] md:text-lg">
                <MapPin className="size-5" aria-hidden="true" />
                {activity.area}, {activity.city}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 md:px-8 lg:grid-cols-[1fr_400px]">
        <div className="flex flex-col gap-10">
          {hydrated && selfRec && (selfRec.reasons.length > 0 || selfRec.warnings.length > 0) && (
            <section className="theme-fade flex flex-col gap-3 rounded-3xl border border-border bg-card p-5" aria-label="Fit for your preferences">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                For your {prefs.group} plan ({people} {people === 1 ? 'person' : 'people'})
              </p>
              {selfRec.reasons.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {selfRec.reasons.map((r) => (
                    <li key={r} className="theme-fade rounded-full bg-soft px-3 py-1 text-xs font-semibold text-soft-foreground">
                      {r}
                    </li>
                  ))}
                </ul>
              )}
              {selfRec.warnings.length > 0 && (
                <ul className="flex flex-col gap-1">
                  {selfRec.warnings.map((w) => (
                    <li key={w} className="flex items-center gap-1.5 text-xs font-medium text-[oklch(0.5_0.12_65)]">
                      <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                      {w}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section className="flex flex-col gap-4" aria-labelledby="about">
            <h2 id="about" className="text-2xl font-bold text-foreground">About this experience</h2>
            <p className="text-lg leading-relaxed text-pretty text-foreground/80">{activity.description}</p>
          </section>

          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Fact icon={Clock} label="Recommended duration" value={formatHours(activity.duration)} />
            <Fact icon={Sunrise} label="Best time" value={activity.bestTime} />
            <Fact icon={MapPin} label="Location" value={activity.area} />
            <Fact icon={Users} label="Ideal for" value={activity.groups.join(', ')} />
          </dl>

          <section className="flex flex-col gap-4" aria-labelledby="highlights">
            <h2 id="highlights" className="text-2xl font-bold text-foreground">What’s included</h2>
            <ul className="flex flex-col gap-3">
              {activity.highlights.map((h) => (
                <li key={h} className="flex items-center gap-3 text-base text-foreground">
                  <span className="theme-fade flex size-7 items-center justify-center rounded-full bg-soft text-soft-foreground">
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-4" aria-labelledby="suitable">
            <h2 id="suitable" className="text-2xl font-bold text-foreground">Suitable group types</h2>
            <ul className="flex flex-wrap gap-2">
              {(['Couple', 'Friends', 'Family', 'Solo'] as const).map((g) => {
                const ok = activity.groups.includes(g)
                return (
                  <li
                    key={g}
                    className={cn(
                      'theme-fade rounded-full border px-4 py-2 text-sm font-semibold',
                      ok ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground line-through',
                    )}
                  >
                    {g}
                    <span className="sr-only">{ok ? ' — suitable' : ' — not ideal'}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Pricing and booking">
          <div className="theme-fade flex flex-col gap-6 rounded-3xl border border-border bg-card p-6 shadow-xl shadow-foreground/5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-sm text-muted-foreground">Estimated price</span>
                <span className="text-4xl font-extrabold text-foreground">
                  {formatINR(activity.price)}
                  <span className="text-sm font-medium text-muted-foreground"> / person</span>
                </span>
              </div>
              {hydrated && <SuitabilityBadge value={suitability} />}
            </div>

            <section className="flex flex-col gap-3" aria-labelledby="breakdown">
              <h2 id="breakdown" className="text-sm font-bold text-foreground">Budget breakdown per person</h2>
              <div className="flex h-3 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                {activity.breakdown.map((b, i) => (
                  <span
                    key={b.label}
                    className="theme-fade h-full bg-primary"
                    style={{ width: `${b.share * 100}%`, opacity: 1 - i * 0.22 }}
                  />
                ))}
              </div>
              <ul className="flex flex-col gap-2 text-sm">
                {activity.breakdown.map((b, i) => (
                  <li key={b.label} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span className="theme-fade size-2.5 rounded-full bg-primary" style={{ opacity: 1 - i * 0.22 }} aria-hidden="true" />
                      {b.label}
                    </span>
                    <span className="font-mono font-semibold text-foreground">{formatINR(activity.price * b.share)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flex flex-col gap-2 rounded-2xl bg-muted p-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>
                  {formatINR(activity.price)} × {people} {people === 1 ? 'person' : 'people'}
                </span>
                <span className="font-mono font-semibold text-foreground">{formatINR(activity.price * people)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Your group budget</span>
                <span className="font-mono">{formatINR(prefs.budget * people)}</span>
              </div>
            </div>

            {added ? (
              <Link
                href="/itinerary"
                className="theme-fade flex items-center justify-center gap-2 rounded-full bg-soft px-6 py-4 text-base font-semibold text-soft-foreground"
              >
                <CalendarRange className="size-5" aria-hidden="true" />
                In itinerary — view plan
              </Link>
            ) : (
              <button
                type="button"
                onClick={add}
                className="theme-fade flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
              >
                <Plus className="size-5" aria-hidden="true" />
                Add to Itinerary
              </button>
            )}
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 md:px-8" aria-labelledby="similar">
          <h2 id="similar" className="text-2xl font-bold text-foreground md:text-3xl">
            Similar experiences in {activity.city}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((r) => (
              <ActivityCard
                key={r.activity.id}
                activity={r.activity}
                match={hydrated ? r.match : undefined}
                suitability={hydrated ? r.suitability : undefined}
                reasons={hydrated ? r.reasons : undefined}
                warnings={hydrated ? r.warnings : undefined}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function Fact({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="theme-fade flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
      <Icon className="size-5 text-primary" aria-hidden="true" />
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-bold text-foreground">{value}</dd>
    </div>
  )
}
