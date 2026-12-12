'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, SearchX, SlidersHorizontal, SlidersVertical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { INTERESTS, TIME_WINDOWS } from '@/lib/data'
import { buildTimeline, formatINR, recommend } from '@/lib/planner'
import type { Category } from '@/lib/types'
import { useAppStore } from '@/components/providers/app-store'
import { ActivityCard } from '@/components/experience/activity-card'
import { OptionChip } from '@/components/explore/option-chip'

type DurationFilter = 'any' | 'short' | 'half' | 'long'
const DURATIONS: { value: DurationFilter; label: string; test: (h: number) => boolean }[] = [
  { value: 'any', label: 'Any length', test: () => true },
  { value: 'short', label: 'Under 2 hrs', test: (h) => h <= 2 },
  { value: 'half', label: '2 – 4 hrs', test: (h) => h > 2 && h <= 4 },
  { value: 'long', label: '4+ hrs', test: (h) => h > 4 },
]

type Sort = 'match' | 'price-asc' | 'price-desc'

export function RecommendationsView() {
  const { prefs, hydrated, itinerary } = useAppStore()
  const all = useMemo(() => recommend(prefs), [prefs])
  const ceiling = Math.max(...all.map((r) => r.activity.price), 500)
  const [maxPrice, setMaxPrice] = useState<number | null>(null)
  const [category, setCategory] = useState<Category | 'All'>('All')
  const [duration, setDuration] = useState<DurationFilter>('any')
  const [sort, setSort] = useState<Sort>('match')
  const [showFilters, setShowFilters] = useState(false)

  const priceCap = maxPrice ?? ceiling
  const results = all
    .filter((r) => r.activity.price <= priceCap)
    .filter((r) => category === 'All' || r.activity.category === category)
    .filter((r) => DURATIONS.find((d) => d.value === duration)!.test(r.activity.duration))
    .sort((a, b) =>
      sort === 'match' ? b.match - a.match : sort === 'price-asc' ? a.activity.price - b.activity.price : b.activity.price - a.activity.price,
    )

  const { total } = buildTimeline(itinerary.items, itinerary.startTime, prefs.people)
  const groupBudget = prefs.budget * prefs.people
  const timeLabel = TIME_WINDOWS.find((t) => t.value === prefs.time)?.label

  const reset = () => {
    setMaxPrice(null)
    setCategory('All')
    setDuration('any')
  }

  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" />

  return (
    <div className="flex flex-col gap-8">
      <div className="theme-fade flex flex-col gap-4 rounded-3xl border border-border bg-card p-4 md:flex-row md:items-center md:justify-between md:p-5">
        <ul className="flex flex-wrap gap-2 text-sm" aria-label="Your preferences">
          {[prefs.city, `${prefs.group} · ${prefs.people}`, `${formatINR(prefs.budget)} pp`, prefs.mood, timeLabel, ...prefs.interests].map((t) => (
            <li key={t} className="theme-fade rounded-full bg-soft px-3 py-1.5 font-semibold text-soft-foreground">
              {t}
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <Link href="/explore" className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted">
            <SlidersVertical className="size-4" aria-hidden="true" />
            Edit preferences
          </Link>
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            aria-expanded={showFilters}
            aria-controls="filters"
            className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted lg:hidden"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filters
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside
          id="filters"
          aria-label="Filters"
          className={cn('flex-col gap-6 lg:sticky lg:top-28 lg:flex lg:self-start', showFilters ? 'flex' : 'hidden')}
        >
          <div className="theme-fade flex flex-col gap-6 rounded-3xl border border-border bg-card p-5">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label htmlFor="price" className="text-sm font-bold text-foreground">
                  Max price / person
                </label>
                <span className="font-mono text-sm font-semibold text-primary">{formatINR(priceCap)}</span>
              </div>
              <input
                id="price"
                type="range"
                min={300}
                max={ceiling}
                step={100}
                value={priceCap}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
              <button
                type="button"
                onClick={() => setMaxPrice(prefs.budget)}
                className="self-start text-xs font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Match my budget ({formatINR(prefs.budget)})
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <p id="cat-filter" className="text-sm font-bold text-foreground">Category</p>
              <div role="radiogroup" aria-labelledby="cat-filter" className="flex flex-wrap gap-2">
                {(['All', ...INTERESTS] as const).map((c) => (
                  <OptionChip key={c} selected={category === c} onClick={() => setCategory(c)} className="px-3 py-1.5 text-xs">
                    {c}
                  </OptionChip>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <p id="dur-filter" className="text-sm font-bold text-foreground">Duration</p>
              <div role="radiogroup" aria-labelledby="dur-filter" className="flex flex-wrap gap-2">
                {DURATIONS.map((d) => (
                  <OptionChip key={d.value} selected={duration === d.value} onClick={() => setDuration(d.value)} className="px-3 py-1.5 text-xs">
                    {d.label}
                  </OptionChip>
                ))}
              </div>
            </div>

            <button type="button" onClick={reset} className="rounded-full bg-muted px-4 py-2.5 text-sm font-semibold text-foreground hover:opacity-80">
              Clear filters
            </button>
          </div>

          <div className="theme-fade flex flex-col gap-3 rounded-3xl bg-primary p-5 text-primary-foreground">
            <p className="text-sm font-semibold opacity-80">Itinerary so far</p>
            <p className="text-3xl font-extrabold">{formatINR(total)}</p>
            <div className="h-2 overflow-hidden rounded-full bg-primary-foreground/20" aria-hidden="true">
              <div
                className="h-full rounded-full bg-primary-foreground transition-all duration-500"
                style={{ width: `${Math.min(100, (total / groupBudget) * 100)}%` }}
              />
            </div>
            <p className="text-sm opacity-80">
              of {formatINR(groupBudget)} group budget · {itinerary.items.length} {itinerary.items.length === 1 ? 'activity' : 'activities'}
            </p>
            <Link
              href="/itinerary"
              className="mt-1 flex items-center justify-center gap-2 rounded-full bg-primary-foreground px-4 py-3 text-sm font-bold text-primary"
            >
              Build my itinerary
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </aside>

        <section aria-labelledby="results-heading" className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-heading" className="text-lg font-bold text-foreground" aria-live="polite">
              {results.length} {results.length === 1 ? 'experience' : 'experiences'} in {prefs.city}
            </h2>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              Sort by
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="rounded-full border border-border bg-card px-3 py-2 text-sm font-semibold text-foreground"
              >
                <option value="match">Best match</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </label>
          </div>

          {results.length === 0 ? (
            <div className="theme-fade flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <SearchX className="size-10 text-muted-foreground" aria-hidden="true" />
              <p className="text-lg font-bold text-foreground">No experiences match these filters</p>
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Try a higher price cap or a different category.</p>
              <button type="button" onClick={reset} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((r, i) => (
                <ActivityCard
                  key={r.activity.id}
                  activity={r.activity}
                  match={r.match}
                  suitability={r.suitability}
                  reasons={r.reasons}
                  className="animate-rise"
                  style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
