export type Category =
  | 'Adventure'
  | 'Food'
  | 'Shopping'
  | 'Entertainment'
  | 'Nature'
  | 'Workshops'

export type Group = 'Couple' | 'Friends' | 'Family' | 'Solo'
export type Mood = 'Exciting' | 'Relaxing' | 'Romantic' | 'Peaceful'
export type TimeWindow = '2h' | '4h' | '6h' | 'full'
export type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening'
export type City = 'Mumbai' | 'Delhi' | 'Bengaluru' | 'Goa' | 'Jaipur'

export type Vibe = 'adventure' | 'romantic' | 'friends' | 'family' | 'food' | 'nature'
export type ThemeName = Vibe | 'default'

export interface BudgetLine {
  label: string
  share: number
}

export interface Activity {
  id: string
  name: string
  tagline: string
  category: Category
  city: City
  area: string
  price: number
  duration: number
  groups: Group[]
  moods: Mood[]
  bestTime: TimeOfDay
  image: string
  rating: number
  reviews: number
  description: string
  highlights: string[]
  breakdown: BudgetLine[]
}

export interface Preferences {
  group: Group
  city: City
  budget: number
  interests: Category[]
  mood: Mood
  time: TimeWindow
  people: number
  theme: ThemeName
}

export interface ItineraryItem {
  uid: string
  activityId: string
  duration: number
}

export interface Itinerary {
  name: string
  startTime: string
  items: ItineraryItem[]
  editingPlanId: string | null
}

export interface SavedPlan {
  id: string
  name: string
  city: City
  people: number
  startTime: string
  items: ItineraryItem[]
  total: number
  createdAt: string
}
