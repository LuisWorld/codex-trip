import { spots } from './spots'
import { categories, categoryMap } from './categories'
import { cityMeta, bookingTips } from './meta'
import type { Spot, SpotQuery, SortKey } from '@/types/spot'

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

function sortSpots(list: Spot[], sort: SortKey = 'recommend'): Spot[] {
  const arr = [...list]
  switch (sort) {
    case 'rating':
      return arr.sort((a, b) => b.rating - a.rating)
    case 'price-asc':
      return arr.sort((a, b) => a.ticket - b.ticket || b.rating - a.rating)
    case 'duration':
      return arr.sort((a, b) => a.duration - b.duration || b.rating - a.rating)
    case 'recommend':
    default:
      return arr.sort(
        (a, b) => (a.hotRank ?? 99) - (b.hotRank ?? 99) || b.rating - a.rating,
      )
  }
}

function matchKeyword(spot: Spot, keyword: string): boolean {
  const k = keyword.trim().toLowerCase()
  if (!k) return true
  const haystack = [
    spot.name,
    spot.nameEn,
    spot.pinyin,
    spot.zone,
    ...(spot.aliases ?? []),
    ...spot.tags,
    ...spot.highlights,
  ]
    .join(' ')
    .toLowerCase()
  if (haystack.includes(k)) return true
  // 支持拼音首字母匹配，例如 "gugong" 或 "gg"
  const initials = spot.pinyin.replace(/[^a-z]/g, '')
  return initials.startsWith(k) || initials.includes(k)
}

export const mockApi = {
  async getSpots(query: SpotQuery = {}): Promise<Spot[]> {
    await delay()
    let list = [...spots]
    if (query.category && query.category !== 'all') {
      list = list.filter((s) => s.category === query.category)
    }
    if (query.keyword) {
      list = list.filter((s) => matchKeyword(s, query.keyword as string))
    }
    return sortSpots(list, query.sort)
  },

  async getSpotDetail(id: string): Promise<Spot | null> {
    await delay(150)
    return spots.find((s) => s.id === id) ?? null
  },

  async getRelated(id: string): Promise<Spot[]> {
    await delay(150)
    const current = spots.find((s) => s.id === id)
    if (!current) return []
    const sameZone = spots.filter((s) => s.id !== id && s.zone === current.zone)
    const sameCategory = spots.filter(
      (s) => s.id !== id && s.category === current.category && !sameZone.includes(s),
    )
    return [...sameZone, ...sameCategory].slice(0, 4)
  },
}

export { spots, categories, categoryMap, cityMeta, bookingTips }
