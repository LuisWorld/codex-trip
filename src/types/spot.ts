export type SpotCategory =
  | 'landmark'
  | 'royal'
  | 'history'
  | 'hutong'
  | 'park'
  | 'food'

export type Zone = '中轴线' | '城东' | '城西' | '城北' | '城西南'

export interface Spot {
  id: string
  name: string
  nameEn: string
  aliases?: string[]
  pinyin: string
  category: SpotCategory
  zone: Zone
  lng: number
  lat: number
  rating: number
  ratingCount: number
  ticket: number
  ticketNote: string
  duration: number
  openTime: string
  address: string
  subway: string
  bus?: string
  taxi?: string
  phone?: string
  bestTime: string
  summary: string
  highlights: string[]
  tips: string[]
  images: string[]
  tags: string[]
  recommended?: boolean
  hotRank?: number
}

export type SortKey = 'recommend' | 'rating' | 'price-asc' | 'duration'

export interface SpotQuery {
  category?: SpotCategory | 'all'
  keyword?: string
  sort?: SortKey
}

export interface PlanStop {
  spot: Spot
  time: string
  travelNote: string
}

export interface DayPlan {
  day: number
  title: string
  stops: PlanStop[]
  totalHours: number
  travelMinutes: number
  totalTicket: number
}

export interface PlanResult {
  days: DayPlan[]
  totalHours: number
  totalTicket: number
  overloaded: boolean
  lateDay: boolean
}
