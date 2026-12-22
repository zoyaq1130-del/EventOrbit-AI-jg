import { NextResponse } from 'next/server'
import { getAIRecommendations } from '@/lib/ai/gemini'
import { validatePreferences } from '@/lib/ai/types'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  }

  const prefs = validatePreferences(body)
  if (!prefs) {
    return NextResponse.json({ error: 'Invalid outing preferences payload' }, { status: 400 })
  }

  const response = await getAIRecommendations(prefs)
  return NextResponse.json(response)
}
