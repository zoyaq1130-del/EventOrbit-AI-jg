import test from 'node:test'
import assert from 'node:assert/strict'
import {
  TRAVEL_COST_PER_LEG,
  budgetSuitability,
  buildTimeline,
  generateSmartItinerary,
  getItinerarySuggestions,
  recommend,
} from '../lib/planner'
import { validatePreferences } from '../lib/ai/types'
import type { Preferences } from '../lib/types'

const basePrefs: Preferences = {
  group: 'Friends',
  city: 'Bengaluru',
  budget: 2500,
  interests: [],
  mood: 'Exciting',
  time: '6h',
  people: 4,
  theme: 'default',
}

test('recommendations differ meaningfully by group type', () => {
  const friendsTop = recommend({ ...basePrefs, group: 'Friends', people: 4, mood: 'Exciting' })[0]
  const coupleTop = recommend({ ...basePrefs, city: 'Delhi', group: 'Couple', people: 2, mood: 'Romantic' })[0]
  const familyTop = recommend({ ...basePrefs, city: 'Delhi', group: 'Family', people: 4, mood: 'Relaxing' })[0]
  const soloTop = recommend({ ...basePrefs, city: 'Bengaluru', group: 'Solo', people: 1, mood: 'Peaceful' })[0]

  assert.equal(friendsTop.groupFit, true)
  assert.ok(['blr-brewery-hop', 'blr-arcade-bowling', 'blr-nandi-sunrise', 'blr-bouldering'].includes(friendsTop.activity.id))

  assert.equal(coupleTop.groupFit, true)
  assert.ok(coupleTop.activity.groups.includes('Couple'))
  assert.notEqual(coupleTop.activity.id, familyTop.activity.id)

  assert.equal(familyTop.groupFit, true)
  assert.ok(familyTop.activity.groups.includes('Family'))

  assert.equal(soloTop.groupFit, true)
  assert.ok(soloTop.activity.groups.includes('Solo'))
  assert.notEqual(soloTop.activity.id, friendsTop.activity.id)

  // Couple-only dinner in Delhi should NOT be marked groupFit for Family or Solo
  const delhiFamily = recommend({ ...basePrefs, city: 'Delhi', group: 'Family', people: 4, mood: 'Relaxing' })
  const rooftopForFamily = delhiFamily.find((r) => r.activity.id === 'del-rooftop-dinner')
  assert.ok(rooftopForFamily)
  assert.equal(rooftopForFamily.groupFit, false)
  assert.ok(rooftopForFamily.match < familyTop.match)
})

test('budgetSuitability classifies within, stretch, and over tiers', () => {
  assert.equal(budgetSuitability(500, 1000), 'great')
  assert.equal(budgetSuitability(1000, 1000), 'within')
  assert.equal(budgetSuitability(1200, 1000), 'stretch')
  assert.equal(budgetSuitability(1500, 1000), 'over')
})

test('buildTimeline calculates activity + travel costs per person and group total', () => {
  const tl = buildTimeline(
    [
      { uid: '1', activityId: 'mum-sunset-sail', duration: 2 }, // ₹1800
      { uid: '2', activityId: 'mum-food-trail', duration: 3 }, // ₹900
    ],
    '17:00',
    3,
  )
  assert.equal(tl.activitiesPerPerson, 2700)
  assert.equal(tl.travelPerPerson, TRAVEL_COST_PER_LEG)
  assert.equal(tl.perPersonTotal, 2700 + TRAVEL_COST_PER_LEG)
  assert.equal(tl.total, (2700 + TRAVEL_COST_PER_LEG) * 3)
  assert.ok(tl.totalMinutes > 300)
})

test('generateSmartItinerary respects budget and time window without silently exceeding', () => {
  const plan = generateSmartItinerary({
    ...basePrefs,
    city: 'Mumbai',
    budget: 2000,
    people: 2,
    time: '4h',
  })
  assert.equal(plan.withinBudget, true)
  assert.equal(plan.withinTime, true)
  assert.ok(plan.items.length >= 1)
  assert.ok(plan.total <= 4000)
  assert.ok(plan.totalMinutes <= 240)

  // Impossible budget in Goa (cheapest activity is ₹1200 pp)
  const tightPlan = generateSmartItinerary({
    ...basePrefs,
    city: 'Goa',
    budget: 500,
    people: 2,
    time: '4h',
  })
  assert.equal(tightPlan.withinBudget, false)
  assert.ok(tightPlan.note && tightPlan.note.includes('exceeds'))
})

test('getItinerarySuggestions returns actionable fixes when over budget or time', () => {
  const health = getItinerarySuggestions(
    [
      { uid: 'a', activityId: 'goa-scuba', duration: 6 },
      { uid: 'b', activityId: 'goa-beach-dinner', duration: 3 },
    ],
    '09:00',
    {
      ...basePrefs,
      city: 'Goa',
      group: 'Couple',
      people: 2,
      budget: 2500,
      time: '4h',
    },
  )
  assert.ok(health.overBudget > 0)
  assert.ok(health.overMinutes > 0)
  assert.equal(health.suitability, 'over')
  assert.ok(health.fixes.length > 0)
})

test('validatePreferences accepts valid payloads and rejects invalid ones', () => {
  const ok = validatePreferences(basePrefs)
  assert.deepEqual(ok, basePrefs)
  assert.equal(validatePreferences({ ...basePrefs, city: 'InvalidCity' }), null)
  assert.equal(validatePreferences(null), null)
})
