import 'server-only'

const DEFAULT_TIMEOUT_MS = 4000

export function getServerpodUrl(): string | null {
  const raw = process.env.SERVERPOD_URL?.trim()
  if (!raw) return null
  return raw.replace(/\/+$/, '')
}

export interface ServerpodResponse<T = unknown> {
  ok: boolean
  status: number
  data: T | null
  error?: string
}

export async function fetchServerpod<T = unknown>(
  path: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<ServerpodResponse<T>> {
  const baseUrl = getServerpodUrl()
  if (!baseUrl) {
    return { ok: false, status: 503, data: null, error: 'SERVERPOD_URL is not configured' }
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const url = `${baseUrl}${normalizedPath}`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    })

    const text = await res.text()
    let parsed: T | null = null
    if (text) {
      try {
        parsed = JSON.parse(text) as T
      } catch {
        parsed = null
      }
    }

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: parsed,
        error: `Serverpod returned HTTP ${res.status}`,
      }
    }

    return { ok: true, status: res.status, data: parsed }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reach Serverpod'
    return { ok: false, status: 502, data: null, error: message }
  } finally {
    clearTimeout(timer)
  }
}
