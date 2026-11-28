import type { SpotCategory } from '@/types/spot'

export interface Category {
  key: SpotCategory | 'all'
  label: string
  icon: string
}

export const categories: Category[] = [
  { key: 'all', label: '全部', icon: 'grid' },
  { key: 'landmark', label: '必去地标', icon: 'star' },
  { key: 'royal', label: '皇家园林', icon: 'crown' },
  { key: 'history', label: '历史文化', icon: 'book' },
  { key: 'hutong', label: '长城胡同', icon: 'map' },
  { key: 'park', label: '公园休闲', icon: 'leaf' },
  { key: 'food', label: '美食街区', icon: 'utensils' },
]

export const categoryMap: Record<SpotCategory | 'all', Category> = categories.reduce(
  (acc, c) => {
    acc[c.key] = c
    return acc
  },
  {} as Record<SpotCategory | 'all', Category>,
)
