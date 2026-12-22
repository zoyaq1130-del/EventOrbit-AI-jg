import { NextResponse } from 'next/server'
import { getAIStatus } from '@/lib/ai/gemini'

export const dynamic = 'force-dynamic'

export function GET() {
  return NextResponse.json(getAIStatus())
}
