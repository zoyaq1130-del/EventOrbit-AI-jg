import 'server-only'

import { ACTIVITIES, getActivity } from '@/lib/data'
import {
  arrangeByTimeOfDay,
  buildTimeline,
  defaultStartTimeFor,
  formatINR,
  generateSmartItinerary,
  hoursForWindow,
  recommend,
} from '@/lib/planner'
import type { ItineraryItem, Preferences } from '@/lib/types'
import type { AIItineraryResponse, AIRecommendResponse, AIStatus } from './types'

const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash'
const GEMINI_TIMEOUT_MS = 9000

function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || ''
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL
  return { apiKey, model, configured: apiKey.length > 0 }
}

export function getAIStatus(): AIStatus {
  const { configured, model } = getGeminiConfig()
  return configured
    ? {
        aiConnected: true,
        provider: 'gemini',
        model,
        message: `Connected to Gemini (${model})`,
      }
    : {
        aiConnected: false,
        provider: 'rule-based',
        model: null,
        message: 'Running on smart rule-based engine (set GEMINI_API_KEY on server to enable Gemini AI)',
      }
}

async function callGeminiJSON<T>(prompt: string): Promise<T | null> {
  const { apiKey, model, configured } = getGeminiConfig()
  if (!configured) return null

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS)

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    })
    if (!res.ok) return null
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) return null
    return JSON.parse(text) as T
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

function cityCatalogContext(city: Preferences['city']) {
  return ACTIVITIES.filter((a) => a.city === city).map((a) => ({
    id: a.id,
    name: a.name,
    category: a.category,
    area: a.area,
    pricePerPersonINR: a.price,
    durationHours: a.duration,
    groups: a.groups,
    moods: a.moods,
    bestTime: a.bestTime,
  }))
}

interface GeminiRankPayload {
  rankedIds?: string[]
  reasonsById?: Record<string, string[]>
  summary?: string
}

export async function getAIRecommendations(prefs: Preferences): Promise<AIRecommendResponse> {
  const fallback = recommend(prefs)
  const status = getAIStatus()

  if (!status.aiConnected) {
    return {
      mode: 'rule-based',
      aiConnected: false,
      recommendations: fallback,
      summary: `Ranked ${fallback.length} ${prefs.city} experiences for ${prefs.group} (${prefs.people} ${prefs.people === 1 ? 'person' : 'people'}, ${formatINR(prefs.budget)} pp).`,
    }
  }

  const catalog = cityCatalogContext(prefs.city)
  const prompt = [
    'You are EventOrbit AI, an outing planner. Rank ONLY the provided activity IDs from best to worst for the user.',
    'Do NOT invent new IDs, venues, ratings, or prices.',
    `User preferences: ${JSON.stringify(prefs)}`,
    `Available activities in ${prefs.city}: ${JSON.stringify(catalog)}`,
    'Respond with JSON matching: {"rankedIds": string[], "reasonsById": Record<string, string[]>, "summary": string}.',
  ].join('\n')

  const ai = await callGeminiJSON<GeminiRankPayload>(prompt)
  if (!ai?.rankedIds || !Array.isArray(ai.rankedIds)) {
    return {
      mode: 'rule-based',
      aiConnected: true,
      recommendations: fallback,
      summary: `Rule-based fallback used for ${prefs.city}.`,
    }
  }

  const fallbackById = new Map(fallback.map((r) => [r.activity.id, r]))
  const ordered: typeof fallback = []
  const seen = new Set<string>()

  for (const id of ai.rankedIds) {
    const base = fallbackById.get(id)
    if (!base || seen.has(id)) continue
    seen.add(id)
    const aiReasons = Array.isArray(ai.reasonsById?.[id])
      ? ai.reasonsById[id].filter((r): r is string => typeof r === 'string' && r.trim().length > 0).slice(0, 3)
      : []
    ordered.push({
      ...base,
      reasons: aiReasons.length > 0 ? aiReasons : base.reasons,
    })
  }

  for (const r of fallback) {
    if (!seen.has(r.activity.id)) ordered.push(r)
  }

  return {
    mode: 'gemini',
    aiConnected: true,
    recommendations: ordered,
    summary: typeof ai.summary === 'string' && ai.summary.trim() ? ai.summary : `Curated by Gemini for ${prefs.group} in ${prefs.city}.`,
  }
}

interface GeminiItineraryPayload {
  activityIds?: string[]
  summary?: string
}

export async function getAIItinerary(
  prefs: Preferences,
  preferredStartTime?: string,
): Promise<AIItineraryResponse> {
  const fallbackResult = generateSmartItinerary(prefs, preferredStartTime)
  const status = getAIStatus()

  if (!status.aiConnected) {
    return {
      mode: 'rule-based',
      aiConnected: false,
      result: fallbackResult,
      summary:
        fallbackResult.note ??
        `Planned ${fallbackResult.items.length} ${fallbackResult.items.length === 1 ? 'stop' : 'stops'} in ${prefs.city} within your budget and time.`,
    }
  }

  const catalog = cityCatalogContext(prefs.city)
  const groupBudget = prefs.budget * prefs.people
  const maxHours = hoursForWindow(prefs)
  const prompt = [
    'You are EventOrbit AI, an outing itinerary planner. Pick 1 to 4 activity IDs from the provided list ONLY.',
    `Hard constraints: total group cost (including ₹150 per travel leg per person) MUST be <= ₹${groupBudget} for ${prefs.people} people, and total duration + travel MUST be <= ${maxHours} hours.`,
    `User preferences: ${JSON.stringify(prefs)}`,
    `Available activities in ${prefs.city}: ${JSON.stringify(catalog)}`,
    'Respond with JSON: {"activityIds": string[], "summary": string}.',
  ].join('\n')

  const ai = await callGeminiJSON<GeminiItineraryPayload>(prompt)
  if (!ai?.activityIds || !Array.isArray(ai.activityIds)) {
    return {
      mode: 'rule-based',
      aiConnected: true,
      result: fallbackResult,
      summary: 'Rule-based fallback used for itinerary generation.',
    }
  }

  const validItems: ItineraryItem[] = []
  const seen = new Set<string>()
  for (const id of ai.activityIds) {
    if (seen.has(id)) continue
    const act = getActivity(id)
    if (!act || act.city !== prefs.city) continue
    seen.add(id)
    validItems.push({
      uid: Math.random().toString(36).slice(2, 10),
      activityId: act.id,
      duration: act.duration,
    })
  }

  if (validItems.length === 0) {
    return {
      mode: 'rule-based',
      aiConnected: true,
      result: fallbackResult,
      summary: 'Rule-based fallback used for itinerary generation.',
    }
  }

  const ordered = arrangeByTimeOfDay(validItems)
  const startTime = preferredStartTime ?? defaultStartTimeFor(ordered)
  const tl = buildTimeline(ordered, startTime, prefs.people)
  const withinBudget = tl.total <= groupBudget
  const withinTime = tl.totalMinutes <= maxHours * 60

  // Enforce hard budget/time safety: if AI output violated constraints, use validated rule-based plan
  if (!withinBudget || !withinTime) {
    return {
      mode: 'rule-based',
      aiConnected: true,
      result: fallbackResult,
      summary:
        fallbackResult.note ??
        'Adjusted to smart rule-based plan to stay within your budget and available time.',
    }
  }

  return {
    mode: 'gemini',
    aiConnected: true,
    result: {
      items: ordered,
      startTime,
      total: tl.total,
      totalMinutes: tl.totalMinutes,
      withinBudget: true,
      withinTime: true,
      note: null,
    },
    summary:
      typeof ai.summary === 'string' && ai.summary.trim()
        ? ai.summary
        : `Gemini planned ${ordered.length} stops in ${prefs.city}.`,
  }
}
