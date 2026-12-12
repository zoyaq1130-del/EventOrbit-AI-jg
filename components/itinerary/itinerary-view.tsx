'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowDown,
  ArrowUp,
  Car,
  Clock,
  Minus,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Wand2,
  CalendarPlus,
  MapPin,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { TRAVEL_COST_PER_LEG, buildTimeline, formatClock, formatHours, formatINR, recommend } from '@/lib/planner'
import { useAppStore } from '@/components/providers/app-store'
import { ActivityCard } from '@/components/experience/activity-card'

export function ItineraryView() {
  const router = useRouter()
  const {
    hydrated,
    prefs,
    updatePrefs,
    itinerary,
    removeItem,
    moveItem,
    adjustDuration,
    updateItinerary,
    autoArrange,
    clearItinerary,
    savePlan,
    addToItinerary,
  } = useAppStore()

  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" />

  const timeline = buildTimeline(itinerary.items, itinerary.startTime, prefs.people)
  const groupBudget = prefs.budget * prefs.people
  const remaining = groupBudget - timeline.total
  const pct = Math.min(100, (timeline.total / Math.max(groupBudget, 1)) * 100)
  const isEditing = Boolean(itinerary.editingPlanId)

  const suggestions = recommend(prefs)
    .filter((r) => !itinerary.items.some((i) => i.activityId === r.activity.id))
    .slice(0, 3)

  const generate = () => {
    const picks = recommend(prefs).slice(0, 3)
    picks.forEach((p) => addToItinerary(p.activity.id))
    toast.success('Generated your outing', { description: `${picks.length} top matches in ${prefs.city}` })
  }

  const save = () => {
    const plan = savePlan()
    if (plan) {
      toast.success(isEditing ? 'Plan updated' : 'Plan saved', { description: plan.name })
      router.push('/plans')
    }
  }

  if (itinerary.items.length === 0) {
    return (
      <div className="flex flex-col gap-12">
        <div className="theme-fade flex flex-col items-center gap-5 rounded-[2rem] border border-dashed border-border bg-card px-6 py-16 text-center">
          <span className="theme-fade flex size-16 items-center justify-center rounded-full bg-soft text-soft-foreground">
            <CalendarPlus className="size-7" aria-hidden="true" />
          </span>
          <h2 className="text-2xl font-bold text-foreground">Your itinerary is empty</h2>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground">
            Let EventOrbit AI draft an outing from your preferences, or hand-pick experiences from your recommendations.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={generate}
              className="theme-fade flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground"
            >
              <Wand2 className="size-5" aria-hidden="true" />
              Generate with AI
            </button>
            <Link href="/recommendations" className="rounded-full border border-border px-6 py-3.5 text-base font-semibold text-foreground hover:bg-muted">
              Browse recommendations
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-14">
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <section aria-labelledby="timeline-heading" className="flex flex-col gap-6">
          <div className="theme-fade flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 sm:flex-row sm:items-end">
            <label className="flex flex-1 flex-col gap-1.5">
              <span className="text-xs font-semibold text-muted-foreground">Plan name</span>
              <input
                value={itinerary.name}
                onChange={(e) => updateItinerary({ name: e.target.value })}
                maxLength={60}
                className="rounded-xl border border-border bg-background px-3 py-2.5 text-base font-bold text-foreground outline-none focus:ring-3 focus:ring-ring/40"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-muted-foreground">Start time</span>
              <input
                type="time"
                value={itinerary.startTime}
                onChange={(e) => updateItinerary({ startTime: e.target.value || '10:00' })}
                className="rounded-xl border border-border bg-background px-3 py-2.5 font-mono text-base font-semibold text-foreground outline-none focus:ring-3 focus:ring-ring/40"
              />
            </label>
            <div className="flex flex-col gap-1.5">
              <span id="itin-people" className="text-xs font-semibold text-muted-foreground">People</span>
              <div role="group" aria-labelledby="itin-people" className="flex items-center rounded-xl border border-border bg-background">
                <button
                  type="button"
                  aria-label="Decrease people"
                  onClick={() => updatePrefs({ people: Math.max(1, prefs.people - 1) })}
                  className="flex size-11 items-center justify-center text-foreground"
                >
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <output className="w-8 text-center font-mono font-bold text-foreground">{prefs.people}</output>
                <button
                  type="button"
                  aria-label="Increase people"
                  onClick={() => updatePrefs({ people: Math.min(20, prefs.people + 1) })}
                  className="flex size-11 items-center justify-center text-foreground"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="timeline-heading" className="text-xl font-bold text-foreground">
              {formatClock(toMin(itinerary.startTime))} – {formatClock(timeline.endTime)}
              <span className="ml-2 text-sm font-medium text-muted-foreground">({formatHours(timeline.totalMinutes / 60)})</span>
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  autoArrange()
                  toast('Arranged by best time of day')
                }}
                className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <Sparkles className="size-4" aria-hidden="true" />
                Auto-arrange
              </button>
              <button
                type="button"
                onClick={() => {
                  clearItinerary()
                  toast('Itinerary cleared')
                }}
                className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground hover:text-destructive"
              >
                Clear
              </button>
            </div>
          </div>

          <ol className="flex flex-col">
            {timeline.entries.map((e, idx) => (
              <li key={e.item.uid} className="flex flex-col">
                {e.travelBefore !== null && (
                  <div className="flex items-center gap-4 py-3 pl-[1.15rem] sm:pl-[6.4rem]">
                    <span className="theme-fade h-8 w-0.5 rounded-full bg-border" aria-hidden="true" />
                    <span className="flex items-center gap-2 rounded-full border border-dashed border-border px-3 py-1.5 text-xs font-medium text-muted-foreground">
                      <Car className="size-3.5" aria-hidden="true" />
                      ~{e.travelBefore} min travel · est. {formatINR(TRAVEL_COST_PER_LEG * prefs.people)}
                    </span>
                  </div>
                )}
                <div className="flex gap-3 sm:gap-5">
                  <div className="hidden w-20 shrink-0 flex-col items-end pt-4 sm:flex">
                    <span className="font-mono text-sm font-bold whitespace-nowrap text-foreground">{formatClock(e.start)}</span>
                    <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">{formatClock(e.end)}</span>
                  </div>
                  <div className="flex flex-col items-center pt-4">
                    <span className="theme-fade size-3 rounded-full bg-primary ring-4 ring-soft" aria-hidden="true" />
                  </div>
                  <article className="theme-fade animate-rise flex flex-1 flex-col overflow-hidden rounded-3xl border border-border bg-card sm:flex-row">
                    <div className="relative aspect-[16/9] sm:aspect-auto sm:w-44 sm:shrink-0">
                      <Image src={e.activity.image} alt={e.activity.name} fill sizes="(min-width: 640px) 176px, 100vw" className="object-cover" />
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-1">
                          <span className="font-mono text-xs font-semibold text-primary sm:hidden">
                            {formatClock(e.start)} – {formatClock(e.end)}
                          </span>
                          <h3 className="text-base leading-snug font-bold text-foreground">
                            <Link href={`/activity/${e.activity.id}`} className="hover:underline hover:underline-offset-4">
                              {e.activity.name}
                            </Link>
                          </h3>
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="size-3.5" aria-hidden="true" />
                            {e.activity.area}, {e.activity.city} · {e.activity.category}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-base font-bold text-foreground">{formatINR(e.cost)}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatINR(e.activity.price)} × {prefs.people}
                          </p>
                        </div>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1 rounded-full bg-muted p-1" role="group" aria-label={`Duration for ${e.activity.name}`}>
                          <button
                            type="button"
                            onClick={() => adjustDuration(e.item.uid, -0.5)}
                            disabled={e.item.duration <= 0.5}
                            aria-label="Shorten by 30 minutes"
                            className="flex size-8 items-center justify-center rounded-full bg-card text-foreground disabled:opacity-40"
                          >
                            <Minus className="size-3.5" aria-hidden="true" />
                          </button>
                          <span className="flex min-w-20 items-center justify-center gap-1 text-xs font-semibold text-foreground">
                            <Clock className="size-3.5" aria-hidden="true" />
                            {formatHours(e.item.duration)}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustDuration(e.item.uid, 0.5)}
                            disabled={e.item.duration >= 10}
                            aria-label="Extend by 30 minutes"
                            className="flex size-8 items-center justify-center rounded-full bg-card text-foreground disabled:opacity-40"
                          >
                            <Plus className="size-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          <IconBtn label="Move earlier" onClick={() => moveItem(e.item.uid, -1)} disabled={idx === 0}>
                            <ArrowUp className="size-4" aria-hidden="true" />
                          </IconBtn>
                          <IconBtn label="Move later" onClick={() => moveItem(e.item.uid, 1)} disabled={idx === timeline.entries.length - 1}>
                            <ArrowDown className="size-4" aria-hidden="true" />
                          </IconBtn>
                          <IconBtn
                            label={`Remove ${e.activity.name}`}
                            onClick={() => {
                              removeItem(e.item.uid)
                              toast(`Removed ${e.activity.name}`)
                            }}
                            danger
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </IconBtn>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Budget summary">
          <div className="theme-fade flex flex-col gap-5 rounded-3xl border border-border bg-card p-6 shadow-xl shadow-foreground/5">
            <h2 className="text-lg font-bold text-foreground">Estimated expenses</h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              {timeline.entries.map((e) => (
                <li key={e.item.uid} className="flex justify-between gap-3">
                  <span className="truncate text-muted-foreground">{e.activity.name}</span>
                  <span className="shrink-0 font-mono font-semibold text-foreground">{formatINR(e.cost)}</span>
                </li>
              ))}
              {timeline.travelTotal > 0 && (
                <li className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Local travel (est.)</span>
                  <span className="font-mono font-semibold text-foreground">{formatINR(timeline.travelTotal)}</span>
                </li>
              )}
            </ul>
            <div className="flex items-end justify-between border-t border-border pt-4">
              <span className="text-sm font-semibold text-foreground">Total budget</span>
              <span className="text-3xl font-extrabold text-foreground">{formatINR(timeline.total)}</span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div
                  className={cn('h-full rounded-full transition-all duration-500', remaining >= 0 ? 'bg-primary' : 'bg-destructive')}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className={cn('text-sm font-medium', remaining >= 0 ? 'text-muted-foreground' : 'text-destructive')}>
                {remaining >= 0
                  ? `${formatINR(remaining)} left of ${formatINR(groupBudget)} group budget`
                  : `${formatINR(-remaining)} over your ${formatINR(groupBudget)} budget`}
              </p>
              <p className="text-xs text-muted-foreground">≈ {formatINR(timeline.total / prefs.people)} per person</p>
            </div>
            <button
              type="button"
              onClick={save}
              className="theme-fade flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              <Save className="size-5" aria-hidden="true" />
              {isEditing ? 'Update My Plan' : 'Save My Plan'}
            </button>
            <Link href="/recommendations" className="text-center text-sm font-semibold text-muted-foreground hover:text-foreground">
              + Add more experiences
            </Link>
          </div>
        </aside>
      </div>

      {suggestions.length > 0 && (
        <section aria-labelledby="suggest-heading" className="flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" aria-hidden="true" />
            <h2 id="suggest-heading" className="text-2xl font-bold text-foreground">Pairs well with your day</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((s) => (
              <ActivityCard key={s.activity.id} activity={s.activity} match={s.match} suitability={s.suitability} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function toMin(t: string) {
  const [h, m] = t.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

function IconBtn({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  danger?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex size-9 items-center justify-center rounded-full border border-border text-foreground transition-colors disabled:opacity-30',
        danger ? 'hover:border-destructive hover:bg-destructive/10 hover:text-destructive' : 'hover:bg-muted',
      )}
    >
      {children}
    </button>
  )
}
