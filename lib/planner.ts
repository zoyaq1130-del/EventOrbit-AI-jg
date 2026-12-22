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
  if (budget <= 0) return 'over'
  if (price <= budget * 0.6) return 'great'
  if (price <= budget) return 'within'
  if (price <= budget * 1.25) return 'stretch'
  return 'over'
}

export const SUITABILITY_LABEL: Record<Suitability, string> = {
  great: 'Great value',
  within: 'Within budget',
  stretch: 'Slightly over',
  over: 'Over budget',
}

export interface Recommendation {
  activity: Activity
  match: number
  suitability: Suitability
  groupFit: boolean
  reasons: string[]
  warnings: string[]
}

const GROUP_CATEGORY_AFFINITY: Record<Group, Partial<Record<Activity['category'], number>>> = {
  Friends: { Adventure: 12, Entertainment: 12, Food: 10, Shopping: 6 },
  Couple: { Food: 10, Nature: 10, Workshops: 8, Entertainment: 4 },
  Family: { Nature: 10, Entertainment: 10, Shopping: 8, Workshops: 8, Food: 6 },
  Solo: { Workshops: 12, Nature: 12, Adventure: 8, Food: 6, Shopping: 4 },
}

const GROUP_MOOD_AFFINITY: Record<Group, Partial<Record<Mood, number>>> = {
  Friends: { Exciting: 12, Relaxing: 4 },
  Couple: { Romantic: 14, Relaxing: 8, Peaceful: 6 },
  Family: { Relaxing: 10, Peaceful: 8, Exciting: 6 },
  Solo: { Peaceful: 12, Relaxing: 10, Exciting: 4 },
}

const GROUP_LABEL: Record<Group, string> = {
  Friends: 'friends & group energy',
  Couple: 'couples & date vibes',
  Family: 'families & all ages',
  Solo: 'solo explorers',
}

export function recommend(prefs: Preferences): Recommendation[] {
  const hours = hoursForWindow(prefs)
  return ACTIVITIES.filter((a) => a.city === prefs.city)
    .map((a) => {
      let score = 0
      const reasons: string[] = []
      const warnings: string[] = []
      const groupFit = a.groups.includes(prefs.group)

      // 1. Group type weighting (primary differentiator)
      if (groupFit) {
        score += 24
        if (a.groups[0] === prefs.group) {
          score += 10
          reasons.push(`Top pick for ${GROUP_LABEL[prefs.group]}`)
        } else if (a.groups.length === 1) {
          score += 8
          reasons.push(`Tailored for ${GROUP_LABEL[prefs.group]}`)
        } else {
          reasons.push(`Great for ${GROUP_LABEL[prefs.group]}`)
        }
      } else {
        score -= 28
        warnings.push(`Suited for ${a.groups.join(' / ')} rather than ${prefs.group}`)
      }

      // 2. Group size (people) fit
      if (prefs.people === 1) {
        score += a.groups.includes('Solo') ? 8 : -12
      } else if (prefs.people === 2) {
        if (a.groups.includes('Couple') || a.groups.includes('Friends')) score += 4
      } else if (prefs.people >= 3) {
        if (a.groups.length === 1 && a.groups[0] === 'Couple') {
          score -= 16
          warnings.push(`Intimate setup — best for 2 people, not ${prefs.people}`)
        } else if (a.groups.includes('Friends') || a.groups.includes('Family')) {
          score += 6
        }
      }

      // 3. Group category & mood affinity
      score += GROUP_CATEGORY_AFFINITY[prefs.group][a.category] ?? 0
      const bestGroupMoodScore = Math.max(
        0,
        ...a.moods.map((m) => GROUP_MOOD_AFFINITY[prefs.group][m] ?? 0),
      )
      score += bestGroupMoodScore

      // 4. Explicit user interests
      if (prefs.interests.length === 0) {
        score += 10
      } else if (prefs.interests.includes(a.category)) {
        score += 28
        reasons.push(`Matches your interest in ${a.category.toLowerCase()}`)
      } else {
        score -= 6
      }

      // 5. Explicit user mood
      if (a.moods.includes(prefs.mood)) {
        score += 18
        reasons.push(`${prefs.mood} mood`)
      }

      // 6. Budget suitability (per person)
      const suitability = budgetSuitability(a.price, prefs.budget)
      if (suitability === 'great') {
        score += 18
        reasons.push(`Great value under ${formatINR(prefs.budget)}`)
      } else if (suitability === 'within') {
        score += 12
        reasons.push(`Fits your ${formatINR(prefs.budget)} pp budget`)
      } else if (suitability === 'stretch') {
        score -= 6
        warnings.push(`Slightly over your ${formatINR(prefs.budget)} pp budget`)
      } else {
        score -= 26
        warnings.push(`Exceeds your ${formatINR(prefs.budget)} pp budget`)
      }

      // 7. Duration vs available time window
      if (a.duration <= hours) {
        score += a.duration <= hours * 0.75 ? 14 : 10
        reasons.push(`Fits your ${formatHours(hours).toLowerCase()} window`)
      } else {
        score -= 18
        warnings.push(`Takes ${formatHours(a.duration)} (longer than ${formatHours(hours)})`)
      }

      // 8. Theme alignment & rating tie-breaker
      if (prefs.theme !== 'default' && vibesFor(a).includes(prefs.theme)) score += 8
      score += Math.max(0, (a.rating - 4.4) * 5)

      const match = Math.max(22, Math.min(99, Math.round(35 + score * 0.45)))
      return { activity: a, match, suitability, groupFit, reasons, warnings }
    })
    .sort((x, y) => {
      if (x.groupFit !== y.groupFit) return Number(y.groupFit) - Number(x.groupFit)
      return y.match - x.match
    })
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
  const safePeople = Math.max(1, people)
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
      travelTotal += TRAVEL_COST_PER_LEG * safePeople
    }
    const start = cursor
    const end = start + item.duration * 60
    cursor = end
    entries.push({ item, activity, start, end, cost: activity.price * safePeople, travelBefore })
    prev = activity
  }
  const activitiesTotal = entries.reduce((s, e) => s + e.cost, 0)
  const total = activitiesTotal + travelTotal
  return {
    entries,
    activitiesTotal,
    travelTotal,
    total,
    perPersonTotal: Math.round(total / safePeople),
    activitiesPerPerson: Math.round(activitiesTotal / safePeople),
    travelPerPerson: Math.round(travelTotal / safePeople),
    endTime: entries.length ? cursor : toMinutes(startTime),
    totalMinutes: entries.length ? cursor - toMinutes(startTime) : 0,
  }
}

const ORDER = { Morning: 0, Afternoon: 1, Evening: 2 }

export function arrangeByTimeOfDay(items: ItineraryItem[]) {
  return [...items].sort((a, b) => {
    const x = getActivity(a.activityId)
    const y = getActivity(b.activityId)
    const timeDiff = (x ? ORDER[x.bestTime] : 0) - (y ? ORDER[y.bestTime] : 0)
    if (timeDiff !== 0) return timeDiff
    if (x && y) return x.area.localeCompare(y.area)
    return 0
  })
}

export function defaultStartTimeFor(items: ItineraryItem[]): string {
  const first = items[0] ? getActivity(items[0].activityId) : undefined
  if (!first) return '10:00'
  if (first.bestTime === 'Morning') return '08:30'
  if (first.bestTime === 'Afternoon') return '13:00'
  return '17:30'
}

const makeUid = () => Math.random().toString(36).slice(2, 10)

export interface SmartItineraryResult {
  items: ItineraryItem[]
  startTime: string
  total: number
  totalMinutes: number
  withinBudget: boolean
  withinTime: boolean
  note: string | null
}

function getSubsets<T>(arr: T[], maxSize: number): T[][] {
  const result: T[][] = []
  const limit = Math.min(maxSize, arr.length)
  function backtrack(start: number, current: T[]) {
    if (current.length > 0) result.push([...current])
    if (current.length === limit) return
    for (let i = start; i < arr.length; i++) {
      current.push(arr[i])
      backtrack(i + 1, current)
      current.pop()
    }
  }
  backtrack(0, [])
  return result
}

export function generateSmartItinerary(
  prefs: Preferences,
  preferredStartTime?: string,
): SmartItineraryResult {
  const ranked = recommend(prefs)
  const groupCompatible = ranked.filter((r) => r.groupFit)
  const pool = (groupCompatible.length > 0 ? groupCompatible : ranked).slice(0, 8)
  const groupBudget = prefs.budget * Math.max(1, prefs.people)
  const maxMinutes = hoursForWindow(prefs) * 60

  if (pool.length === 0) {
    return {
      items: [],
      startTime: preferredStartTime ?? '10:00',
      total: 0,
      totalMinutes: 0,
      withinBudget: true,
      withinTime: true,
      note: `No activities found for ${prefs.city}.`,
    }
  }

  const subsets = getSubsets(pool, 4)
  let best: {
    score: number
    items: ItineraryItem[]
    startTime: string
    total: number
    totalMinutes: number
  } | null = null

  for (const subset of subsets) {
    const rawItems: ItineraryItem[] = subset.map((r) => ({
      uid: r.activity.id,
      activityId: r.activity.id,
      duration: r.activity.duration,
    }))
    const ordered = arrangeByTimeOfDay(rawItems)
    const startTime = preferredStartTime ?? defaultStartTimeFor(ordered)
    const tl = buildTimeline(ordered, startTime, prefs.people)

    // Never silently exceed budget or available time
    if (tl.total > groupBudget || tl.totalMinutes > maxMinutes) continue

    const categories = new Set(subset.map((r) => r.activity.category))
    const interestHits = prefs.interests.filter((c) => categories.has(c)).length
    const matchSum = subset.reduce((s, r) => s + r.match, 0)
    const timeUtilization = Math.min(1, tl.totalMinutes / Math.max(maxMinutes, 60))
    const crossAreaLegs = tl.entries.filter(
      (e, idx) => idx > 0 && tl.entries[idx - 1].activity.area !== e.activity.area,
    ).length

    const score =
      matchSum +
      categories.size * 10 +
      interestHits * 12 +
      timeUtilization * 16 -
      crossAreaLegs * 2

    if (!best || score > best.score) {
      best = {
        score,
        items: ordered,
        startTime,
        total: tl.total,
        totalMinutes: tl.totalMinutes,
      }
    }
  }

  if (best) {
    return {
      items: best.items.map((i) => ({ ...i, uid: makeUid() })),
      startTime: best.startTime,
      total: best.total,
      totalMinutes: best.totalMinutes,
      withinBudget: true,
      withinTime: true,
      note: null,
    }
  }

  // Fallback when no single activity fits both budget & time: pick lowest-stretch option and warn explicitly
  const fallback = [...pool].sort((a, b) => {
    const aCostOk = Number(a.activity.price <= prefs.budget)
    const bCostOk = Number(b.activity.price <= prefs.budget)
    if (aCostOk !== bCostOk) return bCostOk - aCostOk
    const aTimeOk = Number(a.activity.duration * 60 <= maxMinutes)
    const bTimeOk = Number(b.activity.duration * 60 <= maxMinutes)
    if (aTimeOk !== bTimeOk) return bTimeOk - aTimeOk
    if (a.activity.price !== b.activity.price) return a.activity.price - b.activity.price
    return b.match - a.match
  })[0]

  const item: ItineraryItem = {
    uid: makeUid(),
    activityId: fallback.activity.id,
    duration: fallback.activity.duration,
  }
  const startTime = preferredStartTime ?? defaultStartTimeFor([item])
  const tl = buildTimeline([item], startTime, prefs.people)
  const withinBudget = tl.total <= groupBudget
  const withinTime = tl.totalMinutes <= maxMinutes

  const issues: string[] = []
  if (!withinBudget) {
    issues.push(
      `lowest matching option (${fallback.activity.name} at ${formatINR(fallback.activity.price)} pp) exceeds your ${formatINR(prefs.budget)} pp budget`,
    )
  }
  if (!withinTime) {
    issues.push(
      `takes ${formatHours(fallback.activity.duration)} against your ${formatHours(hoursForWindow(prefs))} window`,
    )
  }

  return {
    items: [item],
    startTime,
    total: tl.total,
    totalMinutes: tl.totalMinutes,
    withinBudget,
    withinTime,
    note: `Budget/time alert: ${issues.join(' and ')}.`,
  }
}

export interface ItineraryFix {
  id: string
  kind: 'swap' | 'trim' | 'remove'
  title: string
  description: string
  savingsAmount: number
  minutesSaved: number
  targetUid: string
  replacementId?: string
  newDuration?: number
}

export function getItinerarySuggestions(
  items: ItineraryItem[],
  startTime: string,
  prefs: Preferences,
): {
  overBudget: number
  overMinutes: number
  suitability: Suitability
  fixes: ItineraryFix[]
} {
  const tl = buildTimeline(items, startTime, prefs.people)
  const groupBudget = prefs.budget * Math.max(1, prefs.people)
  const maxMinutes = hoursForWindow(prefs) * 60
  const overBudget = Math.max(0, tl.total - groupBudget)
  const overMinutes = Math.max(0, tl.totalMinutes - maxMinutes)
  const suitability = budgetSuitability(tl.total, groupBudget)

  const fixes: ItineraryFix[] = []
  if (items.length === 0 || (overBudget === 0 && overMinutes === 0)) {
    return { overBudget, overMinutes, suitability, fixes }
  }

  const usedIds = new Set(items.map((i) => i.activityId))
  const candidates = recommend(prefs).filter((r) => !usedIds.has(r.activity.id))

  // 1. Suggest swapping the most expensive or longest entry with a better-fitting candidate
  const rankedEntries = [...tl.entries].sort((a, b) =>
    overBudget > 0 ? b.cost - a.cost : b.item.duration - a.item.duration,
  )

  for (const entry of rankedEntries.slice(0, 2)) {
    const swapTarget = candidates.find((c) => {
      const savesMoney = overBudget > 0 ? c.activity.price < entry.activity.price : c.activity.price <= entry.activity.price
      const savesTime = overMinutes > 0 ? c.activity.duration < entry.item.duration : c.activity.duration <= entry.item.duration
      return (overBudget > 0 && savesMoney) || (overMinutes > 0 && savesTime)
    })

    if (swapTarget) {
      const savingsAmount = Math.max(0, (entry.activity.price - swapTarget.activity.price) * Math.max(1, prefs.people))
      const minutesSaved = Math.max(0, Math.round((entry.item.duration - swapTarget.activity.duration) * 60))
      fixes.push({
        id: `swap-${entry.item.uid}-${swapTarget.activity.id}`,
        kind: 'swap',
        title: `Swap ${entry.activity.name} → ${swapTarget.activity.name}`,
        description: [
          savingsAmount > 0 ? `Saves ${formatINR(savingsAmount)}` : null,
          minutesSaved > 0 ? `Saves ${formatHours(minutesSaved / 60)}` : null,
          `${swapTarget.match}% match`,
        ]
          .filter(Boolean)
          .join(' · '),
        savingsAmount,
        minutesSaved,
        targetUid: entry.item.uid,
        replacementId: swapTarget.activity.id,
      })
      break
    }
  }

  // 2. If over time, suggest trimming the longest stop
  if (overMinutes > 0) {
    const longest = [...tl.entries].sort((a, b) => b.item.duration - a.item.duration)[0]
    if (longest && longest.item.duration >= 1.5) {
      const trimHours = Math.min(longest.item.duration - 1, Math.ceil(overMinutes / 30) * 0.5)
      const newDuration = Math.max(1, longest.item.duration - trimHours)
      if (newDuration < longest.item.duration) {
        const minutesSaved = Math.round((longest.item.duration - newDuration) * 60)
        fixes.push({
          id: `trim-${longest.item.uid}`,
          kind: 'trim',
          title: `Shorten ${longest.activity.name} to ${formatHours(newDuration)}`,
          description: `Frees ${formatHours(minutesSaved / 60)} to fit your ${formatHours(hoursForWindow(prefs))} window`,
          savingsAmount: 0,
          minutesSaved,
          targetUid: longest.item.uid,
          newDuration,
        })
      }
    }
  }

  // 3. If still useful and > 1 item, suggest removing the heaviest stop
  if (tl.entries.length > 1) {
    const heaviest = rankedEntries[0]
    if (heaviest) {
      const travelSaved = TRAVEL_COST_PER_LEG * Math.max(1, prefs.people)
      const savingsAmount = heaviest.cost + travelSaved
      const minutesSaved = Math.round(heaviest.item.duration * 60) + (heaviest.travelBefore ?? 20)
      fixes.push({
        id: `remove-${heaviest.item.uid}`,
        kind: 'remove',
        title: `Remove ${heaviest.activity.name}`,
        description: `Saves ${formatINR(savingsAmount)} (incl. travel) · ${formatHours(minutesSaved / 60)}`,
        savingsAmount,
        minutesSaved,
        targetUid: heaviest.item.uid,
      })
    }
  }

  return { overBudget, overMinutes, suitability, fixes }
}
