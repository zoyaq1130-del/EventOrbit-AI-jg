'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import {
  ArrowRight,
  Baby,
  Bike,
  Clapperboard,
  Heart,
  Minus,
  Mountain,
  Palette,
  PartyPopper,
  Plus,
  RotateCcw,
  ShoppingBag,
  Smile,
  Sparkles,
  Sun,
  User,
  UtensilsCrossed,
  Users,
  Waves,
  Zap,
  Leaf,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { BUDGETS, CITIES, GROUPS, INTERESTS, MOODS, TIME_WINDOWS, VIBES } from '@/lib/data'
import { formatINR, recommend, themeFromGroup, themeFromMood, vibePreset } from '@/lib/planner'
import type { Category, Group, Mood } from '@/lib/types'
import { useAppStore } from '@/components/providers/app-store'
import { OptionChip, Section } from './option-chip'

const GROUP_ICONS: Record<Group, LucideIcon> = { Couple: Heart, Friends: PartyPopper, Family: Baby, Solo: User }
const INTEREST_ICONS: Record<Category, LucideIcon> = {
  Adventure: Bike,
  Food: UtensilsCrossed,
  Shopping: ShoppingBag,
  Entertainment: Clapperboard,
  Nature: Leaf,
  Workshops: Palette,
}
const MOOD_ICONS: Record<Mood, LucideIcon> = { Exciting: Zap, Relaxing: Waves, Romantic: Heart, Peaceful: Sun }
const INTEREST_THEME: Partial<Record<Category, 'adventure' | 'food' | 'nature'>> = {
  Adventure: 'adventure',
  Food: 'food',
  Nature: 'nature',
}

export function PreferenceForm() {
  const { prefs, updatePrefs, resetPrefs, hydrated } = useAppStore()
  const [customBudget, setCustomBudget] = useState('')
  const [budgetError, setBudgetError] = useState<string | null>(null)
  const isCustom = !BUDGETS.includes(prefs.budget)
  const matches = recommend(prefs).filter((r) => r.match >= 68 && r.groupFit).length
  const activeVibe = VIBES.find((v) => v.id === prefs.theme)

  const toggleInterest = (c: Category) => {
    const has = prefs.interests.includes(c)
    const interests = has ? prefs.interests.filter((i) => i !== c) : [...prefs.interests, c]
    const theme = !has && INTEREST_THEME[c] ? INTEREST_THEME[c] : prefs.theme
    updatePrefs({ interests, theme })
  }

  const applyCustom = (raw: string) => {
    setCustomBudget(raw)
    if (!raw.trim()) {
      setBudgetError(null)
      return
    }
    const n = Number(raw.replace(/[^\d]/g, ''))
    if (!Number.isFinite(n) || n < 100 || n > 100000) {
      setBudgetError('Enter a budget between ₹100 and ₹1,00,000 per person')
      return
    }
    setBudgetError(null)
    updatePrefs({ budget: n })
  }

  if (!hydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]" aria-busy="true" aria-label="Loading preferences">
        <div className="flex flex-col gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-3xl border border-border bg-card" />
          ))}
        </div>
        <div className="h-[460px] animate-pulse rounded-3xl border border-border bg-card" />
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-5">
        <Section id="vibe" title="Experience category" hint="Sets the mood of the whole app — and nudges your other choices.">
          <div role="radiogroup" aria-labelledby="vibe" className="grid grid-cols-2 gap-2.5 min-[440px]:grid-cols-3 md:grid-cols-6">
            {VIBES.map((v) => {
              const selected = prefs.theme === v.id
              return (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-theme={v.id}
                  onClick={() => {
                    const preset = vibePreset(v.id)
                    updatePrefs({ ...preset, interests: preset.interests ? Array.from(new Set([...prefs.interests, ...preset.interests])) : prefs.interests })
                  }}
                  className={cn(
                    'group relative flex aspect-square flex-col justify-end overflow-hidden rounded-2xl p-2.5 text-left transition-all duration-300 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                    selected ? 'ring-4 ring-primary ring-offset-2 ring-offset-card' : 'opacity-85 hover:opacity-100',
                  )}
                >
                  <Image src={v.image} alt="" fill sizes="120px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-t from-[oklch(0.15_0.02_260/0.8)] to-transparent" />
                  <span className="relative flex items-center gap-1.5 text-xs font-bold text-[oklch(0.99_0_0)] sm:text-sm">
                    <span className="size-2 shrink-0 rounded-full bg-primary ring-2 ring-[oklch(1_0_0/0.7)]" aria-hidden="true" />
                    <span className="truncate">{v.label}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </Section>

        <Section id="group" title="Who’s going?">
          <div role="radiogroup" aria-labelledby="group" className="flex flex-wrap gap-2">
            {GROUPS.map((g) => (
              <OptionChip
                key={g}
                icon={GROUP_ICONS[g]}
                selected={prefs.group === g}
                onClick={() => {
                  const theme = themeFromGroup(g)
                  updatePrefs({
                    group: g,
                    ...(theme ? { theme } : {}),
                    ...(g === 'Solo' ? { people: 1 } : g === 'Couple' ? { people: 2 } : prefs.people < 3 ? { people: 4 } : {}),
                  })
                }}
              >
                {g}
              </OptionChip>
            ))}
          </div>
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-muted p-3 pl-5">
            <span id="people-label" className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Users className="size-4" aria-hidden="true" />
              Number of people
            </span>
            <div className="flex items-center gap-1" role="group" aria-labelledby="people-label">
              <button
                type="button"
                onClick={() => updatePrefs({ people: Math.max(1, prefs.people - 1) })}
                className="flex size-10 items-center justify-center rounded-full bg-card text-foreground disabled:opacity-40"
                disabled={prefs.people <= 1}
                aria-label="Decrease people"
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <output className="w-10 text-center font-mono text-lg font-bold text-foreground" aria-live="polite">
                {prefs.people}
              </output>
              <button
                type="button"
                onClick={() => updatePrefs({ people: Math.min(20, prefs.people + 1) })}
                className="flex size-10 items-center justify-center rounded-full bg-card text-foreground disabled:opacity-40"
                disabled={prefs.people >= 20}
                aria-label="Increase people"
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Section>

        <Section id="city" title="Where are you?">
          <div role="radiogroup" aria-labelledby="city" className="flex flex-wrap gap-2">
            {CITIES.map((c) => (
              <OptionChip key={c} selected={prefs.city === c} onClick={() => updatePrefs({ city: c })}>
                {c}
              </OptionChip>
            ))}
          </div>
        </Section>

        <Section id="budget" title="Budget per person">
          <div role="radiogroup" aria-labelledby="budget" className="flex flex-wrap items-center gap-2">
            {BUDGETS.map((b) => (
              <OptionChip
                key={b}
                selected={prefs.budget === b}
                onClick={() => {
                  setCustomBudget('')
                  setBudgetError(null)
                  updatePrefs({ budget: b })
                }}
              >
                <span className="font-mono">{formatINR(b)}</span>
              </OptionChip>
            ))}
            <label
              className={cn(
                'theme-fade flex items-center gap-1 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors focus-within:ring-3 focus-within:ring-ring/40',
                isCustom ? 'border-primary bg-soft text-soft-foreground' : 'border-border bg-card text-foreground',
              )}
            >
              <span className="sr-only">Custom budget in rupees</span>
              <span aria-hidden="true">₹</span>
              <input
                inputMode="numeric"
                placeholder="Custom"
                value={customBudget || (isCustom ? String(prefs.budget) : '')}
                onChange={(e) => applyCustom(e.target.value)}
                className="w-20 bg-transparent py-1 font-mono outline-none placeholder:font-sans placeholder:text-muted-foreground"
              />
            </label>
          </div>
          {budgetError && <p className="text-xs font-medium text-destructive">{budgetError}</p>}
        </Section>

        <Section id="interests" title="Interests" hint="Pick as many as you like.">
          <div role="group" aria-labelledby="interests" className="flex flex-wrap gap-2">
            {INTERESTS.map((c) => (
              <OptionChip
                key={c}
                role="checkbox"
                icon={INTEREST_ICONS[c]}
                selected={prefs.interests.includes(c)}
                onClick={() => toggleInterest(c)}
              >
                {c}
              </OptionChip>
            ))}
          </div>
        </Section>

        <div className="grid gap-5 md:grid-cols-2">
          <Section id="mood" title="Mood">
            <div role="radiogroup" aria-labelledby="mood" className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <OptionChip
                  key={m}
                  icon={MOOD_ICONS[m]}
                  selected={prefs.mood === m}
                  onClick={() => {
                    const theme = themeFromMood(m)
                    updatePrefs({ mood: m, ...(theme ? { theme } : {}) })
                  }}
                >
                  {m}
                </OptionChip>
              ))}
            </div>
          </Section>
          <Section id="time" title="Available time">
            <div role="radiogroup" aria-labelledby="time" className="flex flex-wrap gap-2">
              {TIME_WINDOWS.map((t) => (
                <OptionChip key={t.value} selected={prefs.time === t.value} onClick={() => updatePrefs({ time: t.value })}>
                  {t.label}
                </OptionChip>
              ))}
            </div>
          </Section>
        </div>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Your outing summary">
        <div className="theme-fade flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-foreground/5">
          <div className="relative aspect-[16/10]">
            <Image
              key={activeVibe?.id ?? 'default'}
              src={activeVibe?.image ?? VIBES[5].image}
              alt=""
              fill
              sizes="380px"
              className="animate-in fade-in object-cover duration-700"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-[oklch(0.15_0.02_260/0.75)] to-transparent" />
            <span className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-card/95 px-3 py-1.5 text-xs font-bold text-foreground">
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
              {activeVibe ? `${activeVibe.label} theme` : 'Classic theme'}
            </span>
          </div>
          <div className="flex flex-col gap-5 p-6">
            <h2 className="text-xl font-bold text-foreground">Your outing</h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Summary label="Group" value={`${prefs.group} · ${prefs.people}`} />
              <Summary label="City" value={prefs.city} />
              <Summary label="Budget" value={`${formatINR(prefs.budget)} pp`} />
              <Summary label="Total" value={formatINR(prefs.budget * prefs.people)} />
              <Summary label="Mood" value={prefs.mood} />
              <Summary label="Time" value={TIME_WINDOWS.find((t) => t.value === prefs.time)?.label ?? ''} />
              <div className="col-span-2 flex flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">Interests</dt>
                <dd className="font-semibold text-foreground">{prefs.interests.length ? prefs.interests.join(', ') : 'Open to anything'}</dd>
              </div>
            </dl>
            <p className="theme-fade flex items-center gap-2 rounded-2xl bg-soft px-4 py-3 text-sm font-medium text-soft-foreground" aria-live="polite">
              <Mountain className="size-4 shrink-0" aria-hidden="true" />
              {matches} strong {matches === 1 ? 'match' : 'matches'} in {prefs.city}
            </p>
            <Link
              href="/recommendations"
              className="theme-fade group flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              Show recommendations
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setCustomBudget('')
                setBudgetError(null)
                resetPrefs()
              }}
              className="flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset preferences
            </button>
          </div>
        </div>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Smile className="size-3.5" aria-hidden="true" />
          Preferences are saved on this device
        </p>
      </aside>
    </div>
  )
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-semibold text-foreground">{value}</dd>
    </div>
  )
}
