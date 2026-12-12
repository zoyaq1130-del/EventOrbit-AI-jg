'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getActivity } from '@/lib/data'
import { arrangeByTimeOfDay, buildTimeline } from '@/lib/planner'
import type { Itinerary, Preferences, SavedPlan } from '@/lib/types'

const KEYS = { prefs: 'eo:prefs', itinerary: 'eo:itinerary', plans: 'eo:plans' }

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
  removeItem: (uid: string) => void
  moveItem: (uid: string, dir: -1 | 1) => void
  adjustDuration: (uid: string, delta: number) => void
  updateItinerary: (patch: Partial<Pick<Itinerary, 'name' | 'startTime'>>) => void
  autoArrange: () => void
  clearItinerary: () => void
  plans: SavedPlan[]
  savePlan: () => SavedPlan | null
  deletePlan: (id: string) => void
  editPlan: (id: string) => void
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

const uid = () => Math.random().toString(36).slice(2, 10)

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false)
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS)
  const [itinerary, setItinerary] = useState<Itinerary>(EMPTY_ITINERARY)
  const [plans, setPlans] = useState<SavedPlan[]>([])

  useEffect(() => {
    setPrefs(read(KEYS.prefs, DEFAULT_PREFS))
    setItinerary(read(KEYS.itinerary, EMPTY_ITINERARY))
    setPlans(readArray<SavedPlan>(KEYS.plans))
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEYS.prefs, JSON.stringify(prefs))
  }, [prefs, hydrated])
  useEffect(() => {
    if (hydrated) localStorage.setItem(KEYS.itinerary, JSON.stringify(itinerary))
  }, [itinerary, hydrated])
  useEffect(() => {
    if (hydrated) localStorage.setItem(KEYS.plans, JSON.stringify(plans))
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

  const removeItem = useCallback((id: string) => {
    setItinerary((it) => ({ ...it, items: it.items.filter((i) => i.uid !== id) }))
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

  const updateItinerary = useCallback((patch: Partial<Pick<Itinerary, 'name' | 'startTime'>>) => {
    setItinerary((it) => ({ ...it, ...patch }))
  }, [])

  const autoArrange = useCallback(() => {
    setItinerary((it) => ({ ...it, items: arrangeByTimeOfDay(it.items) }))
  }, [])

  const clearItinerary = useCallback(() => setItinerary(EMPTY_ITINERARY), [])

  const savePlan = useCallback(() => {
    if (itinerary.items.length === 0) return null
    const first = getActivity(itinerary.items[0].activityId)
    const { total } = buildTimeline(itinerary.items, itinerary.startTime, prefs.people)
    const plan: SavedPlan = {
      id: itinerary.editingPlanId ?? uid(),
      name: itinerary.name.trim() || 'My day out',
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
    return plan
  }, [itinerary, prefs.people, prefs.city])

  const deletePlan = useCallback((id: string) => {
    setPlans((ps) => ps.filter((p) => p.id !== id))
    setItinerary((it) => (it.editingPlanId === id ? { ...it, editingPlanId: null } : it))
  }, [])

  const editPlan = useCallback(
    (id: string) => {
      const plan = plans.find((p) => p.id === id)
      if (!plan) return
      setItinerary({ name: plan.name, startTime: plan.startTime, items: plan.items, editingPlanId: plan.id })
      setPrefs((p) => ({ ...p, people: plan.people, city: plan.city }))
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
      removeItem,
      moveItem,
      adjustDuration,
      updateItinerary,
      autoArrange,
      clearItinerary,
      plans,
      savePlan,
      deletePlan,
      editPlan,
    }),
    [
      hydrated,
      prefs,
      updatePrefs,
      resetPrefs,
      itinerary,
      isInItinerary,
      addToItinerary,
      removeItem,
      moveItem,
      adjustDuration,
      updateItinerary,
      autoArrange,
      clearItinerary,
      plans,
      savePlan,
      deletePlan,
      editPlan,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useAppStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider')
  return ctx
}
