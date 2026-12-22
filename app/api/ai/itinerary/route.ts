import { NextResponse } from 'next/server'
import { getAIItinerary } from '@/lib/ai/gemini'
import { validatePreferences } from '@/lib/ai/types'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  }

  const obj = body && typeof body === 'object' ? (body as Record<string, unknown>) : null
  const prefs = validatePreferences(obj?.prefs ?? obj)
  if (!prefs) {
    return NextResponse.json({ error: 'Invalid outing preferences payload' }, { status: 400 })
  }

  const startTime =
    typeof obj?.startTime === 'string' && /^\d{2}:\d{2}$/.test(obj.startTime)
      ? obj.startTime
      : undefined

  const response = await getAIItinerary(prefs, startTime)
  return NextResponse.json(response)
}
