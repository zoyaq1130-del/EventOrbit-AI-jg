import { NextResponse } from 'next/server'
import { fetchServerpod, getServerpodUrl } from '@/lib/serverpod'

export const dynamic = 'force-dynamic'

interface ServerpodHealthPayload {
  status: string
  service?: string
  database?: string
  timestamp?: string
}

export async function GET() {
  const serverpodUrl = getServerpodUrl()
  if (!serverpodUrl) {
    return NextResponse.json(
      {
        ok: false,
        backendConfigured: false,
        message: 'SERVERPOD_URL is not configured',
      },
      { status: 503 },
    )
  }

  const res = await fetchServerpod<ServerpodHealthPayload>('/api/health')
  if (!res.ok || !res.data) {
    return NextResponse.json(
      {
        ok: false,
        backendConfigured: true,
        error: res.error ?? 'Serverpod health check failed',
      },
      { status: res.status >= 400 ? res.status : 502 },
    )
  }

  return NextResponse.json({
    ok: res.data.status === 'ok',
    backendConfigured: true,
    backend: res.data,
  })
}
