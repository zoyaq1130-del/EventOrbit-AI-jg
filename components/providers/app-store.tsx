'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getActivity } from '@/lib/data'
import { arrangeByTimeOfDay, buildTimeline } from '@/lib/planner'
import type { Itinerary, ItineraryItem, Preferences, SavedPlan } from '@/lib/types'

const KEYS = {
  prefs: 'eo:prefs',
  itinerary: 'eo:itinerary',
  plans: 'eo:plans',
  clientId: 'eo:clientId',
}

export const DEFAULT_PREFS: Preferences = {
  group: 'Friends',
  city: 'Mumbai',
  budget: 2000,
  interests: [],
  mood: 'Exciting',
  time: '4h',
  people: 2,
  theme: 'default',
}

const EMPTY_ITINERARY: Itinerary = {
  name: 'My day out',
  startTime: '10:00',
  items: [],
  editingPlanId: null,
}

interface Store {
  hydrated: boolean
  prefs: Preferences
  updatePrefs: (patch: Partial<Preferences>) => void
  resetPrefs: () => void
  itinerary: Itinerary
  isInItinerary: (activityId: string) => boolean
  addToItinerary: (activityId: string) => boolean
  setGeneratedItinerary: (items: ItineraryItem[], startTime?: string, name?: string) => void
  removeItem: (uid: string) => void
  swapItem: (uid: string, replacementActivityId: string) => boolean
  moveItem: (uid: string, dir: -1 | 1) => void
  adjustDuration: (uid: string, delta: number) => void
  setItemDuration: (uid: string, duration: number) => void
  updateItinerary: (patch: Partial<Pick<Itinerary, 'name' | 'startTime'>>) => void
  autoArrange: () => void
  clearItinerary: () => void
  plans: SavedPlan[]
  savePlan: (asNew?: boolean) => SavedPlan | null
  deletePlan: (id: string) => void
  editPlan: (id: string) => void
  cancelEditPlan: () => void
  duplicatePlan: (id: string) => SavedPlan | null
}

const StoreContext = createContext<Store | null>(null)

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

function readArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

const uid = () => Math.random().toString(36).slice(2, 10)

function getOrCreateClientId(): string {
  try {
    const existing = localStorage.getItem(KEYS.clientId)
    if (existing && existing.trim()) return existing.trim()
    const created = `eo_${uid()}_${Date.now().toString(36)}`
    localStorage.setItem(KEYS.clientId, created)
    return created
  } catch {
    return 'default'
  }
}

function sanitizePlan(p: SavedPlan): SavedPlan {
  return {
    ...p,
    items: sanitizeItems(p.items),
  }
}

function sanitizeItems(items: unknown): ItineraryItem[] {
  if (!Array.isArray(items)) return []
  return items
    .filter((i): i is ItineraryItem => {
      if (!i || typeof i !== 'object') return false
      const item = i as Partial<ItineraryItem>
      return (
        typeof item.uid === 'string' &&
        typeof item.activityId === 'string' &&
        typeof item.duration === 'number' &&
        Boolean(getActivity(item.activityId))
      )
    })
    .map((i) => ({ ...i, duration: Math.min(10, Math.max(0.5, i.duration)) }))
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false)
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS)
  const [itinerary, setItinerary] = useState<Itinerary>(EMPTY_ITINERARY)
  const [plans, setPlans] = useState<SavedPlan[]>([])

  useEffect(() => {
    setPrefs(read(KEYS.prefs, DEFAULT_PREFS))
    const storedItin = read(KEYS.itinerary, EMPTY_ITINERARY)
    setItinerary({
      ...storedItin,
      items: sanitizeItems(storedItin.items),
    })
    const storedPlans = readArray<SavedPlan>(KEYS.plans).map(sanitizePlan)
    setPlans(storedPlans)
    setHydrated(true)

    const clientId = getOrCreateClientId()
    let cancelled = false

    fetch('/api/plans', {
      headers: { 'x-client-id': clientId },
    })
      .then(async (res) => {
        if (!res.ok) return null
        return (await res.json()) as { plans?: SavedPlan[] }
      })
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.plans)) return
        const remotePlans = data.plans.map(sanitizePlan)
        const remoteIds = new Set(remotePlans.map((p) => p.id))
        const localOnly = storedPlans.filter((p) => !remoteIds.has(p.id))

        if (localOnly.length > 0) {
          void fetch('/api/plans', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-client-id': clientId,
            },
            body: JSON.stringify({ plans: localOnly }),
          }).catch(() => {})
        }

        const merged = [...localOnly, ...remotePlans].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        setPlans(merged)
      })
      .catch(() => {
        // Keep localStorage plans when backend is offline
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (hydrated) writeStorage(KEYS.prefs, prefs)
  }, [prefs, hydrated])
  useEffect(() => {
    if (hydrated) writeStorage(KEYS.itinerary, itinerary)
  }, [itinerary, hydrated])
  useEffect(() => {
    if (hydrated) writeStorage(KEYS.plans, plans)
  }, [plans, hydrated])

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme
  }, [prefs.theme])

  const updatePrefs = useCallback((patch: Partial<Preferences>) => {
    setPrefs((p) => ({ ...p, ...patch }))
  }, [])

  const resetPrefs = useCallback(() => setPrefs(DEFAULT_PREFS), [])

  const isInItinerary = useCallback(
    (id: string) => itinerary.items.some((i) => i.activityId === id),
    [itinerary.items],
  )

  const addToItinerary = useCallback(
    (activityId: string) => {
      const activity = getActivity(activityId)
      if (!activity || itinerary.items.some((i) => i.activityId === activityId)) return false
      setItinerary((it) => ({
        ...it,
        items: arrangeByTimeOfDay([...it.items, { uid: uid(), activityId, duration: activity.duration }]),
      }))
      return true
    },
    [itinerary.items],
  )

  const setGeneratedItinerary = useCallback(
    (items: ItineraryItem[], startTime?: string, name?: string) => {
      const valid = sanitizeItems(items)
      setItinerary((it) => ({
        ...it,
        ...(startTime ? { startTime } : {}),
        ...(name ? { name } : {}),
        items: arrangeByTimeOfDay(valid),
      }))
    },
    [],
  )

  const removeItem = useCallback((id: string) => {
    setItinerary((it) => ({ ...it, items: it.items.filter((i) => i.uid !== id) }))
  }, [])

  const swapItem = useCallback((targetUid: string, replacementActivityId: string) => {
    const replacement = getActivity(replacementActivityId)
    if (!replacement) return false
    setItinerary((it) => ({
      ...it,
      items: arrangeByTimeOfDay(
        it.items.map((i) =>
          i.uid === targetUid
            ? { uid: uid(), activityId: replacement.id, duration: replacement.duration }
            : i,
        ),
      ),
    }))
    return true
  }, [])

  const moveItem = useCallback((id: string, dir: -1 | 1) => {
    setItinerary((it) => {
      const idx = it.items.findIndex((i) => i.uid === id)
      const target = idx + dir
      if (idx < 0 || target < 0 || target >= it.items.length) return it
      const items = [...it.items]
      ;[items[idx], items[target]] = [items[target], items[idx]]
      return { ...it, items }
    })
  }, [])

  const adjustDuration = useCallback((id: string, delta: number) => {
    setItinerary((it) => ({
      ...it,
      items: it.items.map((i) =>
        i.uid === id ? { ...i, duration: Math.min(10, Math.max(0.5, i.duration + delta)) } : i,
      ),
    }))
  }, [])

  const setItemDuration = useCallback((id: string, duration: number) => {
    const clamped = Math.min(10, Math.max(0.5, duration))
    setItinerary((it) => ({
      ...it,
      items: it.items.map((i) => (i.uid === id ? { ...i, duration: clamped } : i)),
    }))
  }, [])

  const updateItinerary = useCallback((patch: Partial<Pick<Itinerary, 'name' | 'startTime'>>) => {
    setItinerary((it) => ({ ...it, ...patch }))
  }, [])

  const autoArrange = useCallback(() => {
    setItinerary((it) => ({ ...it, items: arrangeByTimeOfDay(it.items) }))
  }, [])

  const clearItinerary = useCallback(() => setItinerary(EMPTY_ITINERARY), [])

  const savePlan = useCallback(
    (asNew = false) => {
      if (itinerary.items.length === 0) return null
      const first = getActivity(itinerary.items[0].activityId)
      const { total } = buildTimeline(itinerary.items, itinerary.startTime, prefs.people)
      const id = asNew ? uid() : (itinerary.editingPlanId ?? uid())
      const baseName = itinerary.name.trim() || 'My day out'
      const plan: SavedPlan = {
        id,
        name: asNew && itinerary.editingPlanId ? `${baseName} (copy)` : baseName,
        city: first?.city ?? prefs.city,
        people: prefs.people,
        startTime: itinerary.startTime,
        items: itinerary.items,
        total,
        createdAt: new Date().toISOString(),
      }
      setPlans((ps) => {
        const exists = ps.some((p) => p.id === plan.id)
        return exists ? ps.map((p) => (p.id === plan.id ? plan : p)) : [plan, ...ps]
      })
      setItinerary(EMPTY_ITINERARY)
      void fetch('/api/plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-client-id': getOrCreateClientId(),
        },
        body: JSON.stringify(plan),
      }).catch(() => {})
      return plan
    },
    [itinerary, prefs.people, prefs.city],
  )

  const deletePlan = useCallback((id: string) => {
    setPlans((ps) => ps.filter((p) => p.id !== id))
    setItinerary((it) => (it.editingPlanId === id ? { ...it, editingPlanId: null } : it))
    void fetch(`/api/plans?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'x-client-id': getOrCreateClientId() },
    }).catch(() => {})
  }, [])

  const editPlan = useCallback(
    (id: string) => {
      const plan = plans.find((p) => p.id === id)
      if (!plan) return
      setItinerary({
        name: plan.name,
        startTime: plan.startTime,
        items: plan.items.map((i) => ({ ...i })),
        editingPlanId: plan.id,
      })
      setPrefs((p) => ({ ...p, people: plan.people, city: plan.city }))
    },
    [plans],
  )

  const cancelEditPlan = useCallback(() => {
    setItinerary(EMPTY_ITINERARY)
  }, [])

  const duplicatePlan = useCallback(
    (id: string) => {
      const plan = plans.find((p) => p.id === id)
      if (!plan) return null
      const copy: SavedPlan = {
        ...plan,
        id: uid(),
        name: `${plan.name} (copy)`,
        items: plan.items.map((i) => ({ ...i, uid: uid() })),
        createdAt: new Date().toISOString(),
      }
      setPlans((ps) => [copy, ...ps])
      void fetch('/api/plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-client-id': getOrCreateClientId(),
        },
        body: JSON.stringify(copy),
      }).catch(() => {})
      return copy
    },
    [plans],
  )

  const value = useMemo<Store>(
    () => ({
      hydrated,
      prefs,
      updatePrefs,
      resetPrefs,
      itinerary,
      isInItinerary,
      addToItinerary,
      setGeneratedItinerary,
      removeItem,
      swapItem,
      moveItem,
      adjustDuration,
      setItemDuration,
      updateItinerary,
      autoArrange,
      clearItinerary,
      plans,
      savePlan,
      deletePlan,
      editPlan,
      cancelEditPlan,
      duplicatePlan,
    }),
    [
      hydrated,
      prefs,
      updatePrefs,
      resetPrefs,
      itinerary,
      isInItinerary,
      addToItinerary,
      setGeneratedItinerary,
      removeItem,
      swapItem,
      moveItem,
      adjustDuration,
      setItemDuration,
      updateItinerary,
      autoArrange,
      clearItinerary,
      plans,
      savePlan,
      deletePlan,
      editPlan,
      cancelEditPlan,
      duplicatePlan,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useAppStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider')
  return ctx
}
