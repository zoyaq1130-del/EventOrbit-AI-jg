import { CITIES, GROUPS, INTERESTS, MOODS, TIME_WINDOWS, VIBES } from '../data'
import type { Recommendation, SmartItineraryResult } from '../planner'
import type { Preferences, ThemeName } from '../types'

export type AIProviderMode = 'gemini' | 'rule-based'

export interface AIStatus {
  aiConnected: boolean
  provider: AIProviderMode
  model: string | null
  message: string
}

export interface AIRecommendResponse {
  mode: AIProviderMode
  aiConnected: boolean
  recommendations: Recommendation[]
  summary: string
}

export interface AIItineraryResponse {
  mode: AIProviderMode
  aiConnected: boolean
  result: SmartItineraryResult
  summary: string
}

const VALID_THEMES = new Set<ThemeName>(['default', ...VIBES.map((v) => v.id)])
const VALID_TIMES = new Set(TIME_WINDOWS.map((t) => t.value))

export function validatePreferences(raw: unknown): Preferences | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Record<string, unknown>

  const group = GROUPS.find((g) => g === obj.group)
  const city = CITIES.find((c) => c === obj.city)
  const mood = MOODS.find((m) => m === obj.mood)
  const time = typeof obj.time === 'string' && VALID_TIMES.has(obj.time as Preferences['time'])
    ? (obj.time as Preferences['time'])
    : null

  const budget = typeof obj.budget === 'number' && Number.isFinite(obj.budget)
    ? Math.min(100000, Math.max(100, Math.round(obj.budget)))
    : null
  const people = typeof obj.people === 'number' && Number.isFinite(obj.people)
    ? Math.min(20, Math.max(1, Math.round(obj.people)))
    : null

  if (!group || !city || !mood || !time || budget === null || people === null) {
    return null
  }

  const interests = Array.isArray(obj.interests)
    ? obj.interests.filter((i): i is Preferences['interests'][number] =>
        typeof i === 'string' && INTERESTS.includes(i as Preferences['interests'][number]),
      )
    : []

  const theme = typeof obj.theme === 'string' && VALID_THEMES.has(obj.theme as ThemeName)
    ? (obj.theme as ThemeName)
    : 'default'

  return { group, city, budget, interests, mood, time, people, theme }
}
