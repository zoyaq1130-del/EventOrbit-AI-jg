import { NextResponse } from 'next/server'
import { fetchServerpod } from '@/lib/serverpod'
import type { SavedPlan } from '@/lib/types'

export const dynamic = 'force-dynamic'

function clientIdFrom(request: Request): string {
  const raw = request.headers.get('x-client-id')?.trim()
  return raw && raw.length > 0 ? raw.slice(0, 64) : 'default'
}

export async function GET(request: Request) {
  const clientId = clientIdFrom(request)
  const res = await fetchServerpod<{ plans: SavedPlan[] }>('/api/plans', {
    method: 'GET',
    headers: { 'x-client-id': clientId },
  })

  if (!res.ok || !res.data) {
    return NextResponse.json(
      { error: res.error ?? 'Failed to load plans from Serverpod' },
      { status: res.status },
    )
  }

  return NextResponse.json(res.data)
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  }

  const clientId = clientIdFrom(request)
  const res = await fetchServerpod('/api/plans', {
    method: 'POST',
    headers: { 'x-client-id': clientId },
    body: JSON.stringify(body),
  })

  if (!res.ok || !res.data) {
    return NextResponse.json(
      { error: res.error ?? 'Failed to save plan to Serverpod' },
      { status: res.status },
    )
  }

  return NextResponse.json(res.data)
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')?.trim()
  if (!id) {
    return NextResponse.json({ error: 'Missing plan id' }, { status: 400 })
  }

  const clientId = clientIdFrom(request)
  const res = await fetchServerpod(`/api/plans?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { 'x-client-id': clientId },
  })

  if (!res.ok || !res.data) {
    return NextResponse.json(
      { error: res.error ?? 'Failed to delete plan from Serverpod' },
      { status: res.status },
    )
  }

  return NextResponse.json(res.data)
}
