'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CalendarHeart, ChevronDown, Clock, Copy, MapPin, Pencil, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { buildTimeline, formatClock, formatHours, formatINR } from '@/lib/planner'
import type { SavedPlan } from '@/lib/types'
import { useAppStore } from '@/components/providers/app-store'

export function PlansView() {
  const { plans, hydrated } = useAppStore()

  if (!hydrated) {
    return (
      <div className="grid gap-6 md:grid-cols-2" aria-busy="true" aria-label="Loading saved plans">
        {[1, 2].map((n) => (
          <div key={n} className="h-96 animate-pulse rounded-3xl border border-border bg-card" />
        ))}
      </div>
    )
  }

  if (plans.length === 0) {
    return (
      <div className="theme-fade flex flex-col items-center gap-5 rounded-[2rem] border border-dashed border-border bg-card px-6 py-16 text-center">
        <span className="theme-fade flex size-16 items-center justify-center rounded-full bg-soft text-soft-foreground">
          <CalendarHeart className="size-7" aria-hidden="true" />
        </span>
        <h2 className="text-2xl font-bold text-foreground">No saved plans yet</h2>
        <p className="max-w-md text-base leading-relaxed text-muted-foreground">
          Build an itinerary and tap Save My Plan — it will live here across page refreshes, ready to reopen or edit anytime.
        </p>
        <Link href="/explore" className="theme-fade rounded-full bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground">
          Start planning
        </Link>
      </div>
    )
  }

  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {plans.map((p, i) => (
        <li key={p.id} className="animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
          <PlanCard plan={p} />
        </li>
      ))}
    </ul>
  )
}

function formatSavedDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))
  } catch {
    return ''
  }
}

function PlanCard({ plan }: { plan: SavedPlan }) {
  const router = useRouter()
  const { editPlan, deletePlan, duplicatePlan } = useAppStore()
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const timeline = buildTimeline(plan.items, plan.startTime, plan.people)
  const cover = timeline.entries.slice(0, 3)
  const savedLabel = formatSavedDate(plan.createdAt)

  return (
    <article className="theme-fade flex flex-col overflow-hidden rounded-3xl border border-border bg-card">
      {cover.length > 0 && (
        <div className="grid h-48 grid-cols-3 gap-1">
          {cover.map((e, i) => (
            <div key={e.item.uid} className={cn('relative', cover.length === 1 && 'col-span-3', cover.length === 2 && i === 0 && 'col-span-2')}>
              <Image src={e.activity.image} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-balance text-foreground">{plan.name}</h2>
              {savedLabel && <span className="text-xs font-medium text-muted-foreground">· {savedLabel}</span>}
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden="true" />
                {plan.city}
              </li>
              <li className="flex items-center gap-1.5">
                <Users className="size-4" aria-hidden="true" />
                {plan.people} {plan.people === 1 ? 'person' : 'people'}
              </li>
              <li className="flex items-center gap-1.5">
                <Clock className="size-4" aria-hidden="true" />
                {timeline.entries.length > 0
                  ? `${formatClock(timeline.entries[0].start)} · ${formatHours(timeline.totalMinutes / 60)}`
                  : plan.startTime}
              </li>
            </ul>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs text-muted-foreground">Total est.</p>
            <p className="text-2xl font-extrabold text-foreground">{formatINR(timeline.total)}</p>
            <p className="text-xs text-muted-foreground">{formatINR(timeline.perPersonTotal)} pp</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={`plan-${plan.id}`}
          className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3 text-sm font-semibold text-foreground"
        >
          {timeline.entries.length} {timeline.entries.length === 1 ? 'activity' : 'activities'}
          <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </button>

        {open && (
          <ol id={`plan-${plan.id}`} className="animate-in fade-in slide-in-from-top-1 flex flex-col gap-3">
            {timeline.entries.map((e) => (
              <li key={e.item.uid} className="flex items-center gap-3">
                <span className="w-16 shrink-0 font-mono text-xs font-semibold text-primary">{formatClock(e.start)}</span>
                <Link href={`/activity/${e.activity.id}`} className="flex-1 truncate text-sm font-semibold text-foreground hover:underline">
                  {e.activity.name}
                </Link>
                <span className="text-xs text-muted-foreground">{formatHours(e.item.duration)}</span>
                <span className="w-16 text-right font-mono text-sm font-semibold text-foreground">{formatINR(e.cost)}</span>
              </li>
            ))}
            {timeline.travelTotal > 0 && (
              <li className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="w-16" />
                <span className="flex-1">Local travel (est.)</span>
                <span className="w-16 text-right font-mono">{formatINR(timeline.travelTotal)}</span>
              </li>
            )}
          </ol>
        )}

        <div className="mt-auto flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              editPlan(plan.id)
              router.push('/itinerary')
            }}
            className="theme-fade flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
          >
            <Pencil className="size-4" aria-hidden="true" />
            Reopen & edit
          </button>
          <button
            type="button"
            onClick={() => {
              const copy = duplicatePlan(plan.id)
              if (copy) toast.success('Plan duplicated', { description: copy.name })
            }}
            aria-label={`Duplicate ${plan.name}`}
            title="Duplicate plan"
            className="flex items-center justify-center gap-2 rounded-full border border-border px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted"
          >
            <Copy className="size-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Duplicate</span>
          </button>
          {confirming ? (
            <div className="flex flex-1 gap-2">
              <button
                type="button"
                onClick={() => {
                  deletePlan(plan.id)
                  toast('Plan deleted', { description: plan.name })
                }}
                className="flex-1 rounded-full bg-destructive px-4 py-3 text-sm font-semibold text-primary-foreground"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-full border border-border px-4 py-3 text-sm font-semibold text-foreground"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="flex items-center justify-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground hover:border-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
