import { ACTIVITIES, TIME_WINDOWS, getActivity, vibesFor } from './data'
import type { Activity, Group, ItineraryItem, Mood, Preferences, ThemeName, Vibe } from './types'

export const formatINR = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`

export const formatHours = (h: number) => {
  if (h >= 8) return 'Full day'
  const whole = Math.floor(h)
  const mins = Math.round((h - whole) * 60)
  if (whole === 0) return `${mins} min`
  return mins ? `${whole}h ${mins}m` : `${whole} hr${whole > 1 ? 's' : ''}`
}

export const hoursForWindow = (p: Preferences) =>
  TIME_WINDOWS.find((t) => t.value === p.time)?.hours ?? 4

export type Suitability = 'great' | 'within' | 'stretch' | 'over'

export function budgetSuitability(price: number, budget: number): Suitability {
  if (price <= budget * 0.6) return 'great'
  if (price <= budget) return 'within'
  if (price <= budget * 1.25) return 'stretch'
  return 'over'
}

export const SUITABILITY_LABEL: Record<Suitability, string> = {
  great: 'Great value',
  within: 'Within budget',
  stretch: 'Slight stretch',
  over: 'Over budget',
}

export interface Recommendation {
  activity: Activity
  match: number
  suitability: Suitability
  reasons: string[]
}

export function recommend(prefs: Preferences): Recommendation[] {
  const hours = hoursForWindow(prefs)
  return ACTIVITIES.filter((a) => a.city === prefs.city)
    .map((a) => {
      let score = 0
      const reasons: string[] = []
      if (prefs.interests.length === 0) score += 20
      else if (prefs.interests.includes(a.category)) {
        score += 32
        reasons.push(`Matches your love of ${a.category.toLowerCase()}`)
      }
      if (a.moods.includes(prefs.mood)) {
        score += 18
        reasons.push(`${prefs.mood} mood`)
      }
      if (a.groups.includes(prefs.group)) {
        score += 18
        reasons.push(`Great for ${prefs.group === 'Solo' ? 'solo explorers' : prefs.group.toLowerCase()}`)
      }
      const suitability = budgetSuitability(a.price, prefs.budget)
      if (suitability === 'great' || suitability === 'within') {
        score += 16
        reasons.push('Fits your budget')
      } else if (suitability === 'stretch') score += 6
      if (a.duration <= hours) score += 10
      else score -= 14
      if (prefs.theme !== 'default' && vibesFor(a).includes(prefs.theme)) score += 8
      const match = Math.max(48, Math.min(99, Math.round(50 + score * 0.5)))
      return { activity: a, match, suitability, reasons }
    })
    .sort((x, y) => y.match - x.match)
}

const VIBE_FROM_GROUP: Record<Group, Vibe | null> = {
  Couple: 'romantic',
  Friends: 'friends',
  Family: 'family',
  Solo: null,
}

export function themeFromGroup(g: Group): ThemeName | null {
  return VIBE_FROM_GROUP[g]
}

export function themeFromMood(m: Mood): ThemeName | null {
  return m === 'Romantic' ? 'romantic' : null
}

export function vibePreset(v: Vibe): Partial<Preferences> {
  switch (v) {
    case 'adventure':
      return { theme: v, interests: ['Adventure'], mood: 'Exciting' }
    case 'romantic':
      return { theme: v, group: 'Couple', mood: 'Romantic', people: 2 }
    case 'friends':
      return { theme: v, group: 'Friends', mood: 'Exciting', people: 4 }
    case 'family':
      return { theme: v, group: 'Family', mood: 'Relaxing', people: 4 }
    case 'food':
      return { theme: v, interests: ['Food'] }
    case 'nature':
      return { theme: v, interests: ['Nature'], mood: 'Peaceful' }
  }
}

export const TRAVEL_COST_PER_LEG = 150

export function travelMinutes(from: Activity, to: Activity) {
  if (from.area === to.area) return 10
  const seed = (from.id.length * 7 + to.id.length * 3) % 4
  return [20, 25, 30, 35][seed]
}

export interface TimelineEntry {
  item: ItineraryItem
  activity: Activity
  start: number
  end: number
  cost: number
  travelBefore: number | null
}

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export const formatClock = (mins: number) => {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440
  const h = Math.floor(m / 60)
  const mm = m % 60
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${mm.toString().padStart(2, '0')} ${suffix}`
}

export function buildTimeline(items: ItineraryItem[], startTime: string, people: number) {
  let cursor = toMinutes(startTime)
  let prev: Activity | null = null
  const entries: TimelineEntry[] = []
  let travelTotal = 0
  for (const item of items) {
    const activity = getActivity(item.activityId)
    if (!activity) continue
    let travelBefore: number | null = null
    if (prev) {
      travelBefore = travelMinutes(prev, activity)
      cursor += travelBefore
      travelTotal += TRAVEL_COST_PER_LEG * people
    }
    const start = cursor
    const end = start + item.duration * 60
    cursor = end
    entries.push({ item, activity, start, end, cost: activity.price * people, travelBefore })
    prev = activity
  }
  const activitiesTotal = entries.reduce((s, e) => s + e.cost, 0)
  return {
    entries,
    activitiesTotal,
    travelTotal,
    total: activitiesTotal + travelTotal,
    endTime: entries.length ? cursor : toMinutes(startTime),
    totalMinutes: entries.length ? cursor - toMinutes(startTime) : 0,
  }
}

const ORDER = { Morning: 0, Afternoon: 1, Evening: 2 }

export function arrangeByTimeOfDay(items: ItineraryItem[]) {
  return [...items].sort((a, b) => {
    const x = getActivity(a.activityId)
    const y = getActivity(b.activityId)
    return (x ? ORDER[x.bestTime] : 0) - (y ? ORDER[y.bestTime] : 0)
  })
}
