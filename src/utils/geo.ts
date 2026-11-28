import type { Spot } from '@/types/spot'

const EARTH_RADIUS = 6371
const WALK_SPEED = 4.2 // km/h
const WALK_RANGE = 1.5 // km 以内优先步行
const CITY_TAXI_SPEED = 20 // km/h 市内平均车速
const LONG_TAXI_SPEED = 45 // km/h 城际/高速平均车速
const LONG_DISTANCE = 20 // km 以上按城际交通估算

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

/** 两点间大圆距离（公里） */
export function distanceKm(a: Spot, b: Spot): number {
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const la1 = toRad(a.lat)
  const la2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(h))
}

/** 估算两点间通行时间（分钟）与建议方式 */
export function travelBetween(from: Spot, to: Spot): { minutes: number; note: string } {
  const straight = distanceKm(from, to)
  const road = straight * 1.3

  if (straight <= WALK_RANGE) {
    const minutes = Math.max(5, Math.round((straight * 1000) / (WALK_SPEED * 1000 / 60)))
    return {
      minutes,
      note: `步行约 ${minutes} 分钟`,
    }
  }

  if (road > LONG_DISTANCE) {
    const minutes = Math.round((road / LONG_TAXI_SPEED) * 60 + 10)
    const hours = Math.round((minutes / 60) * 10) / 10
    return {
      minutes,
      note: `打车/包车约 ${hours} 小时（路程较远）`,
    }
  }

  const byTaxi = Math.round((road / CITY_TAXI_SPEED) * 60 + 5)
  const byMetro = Math.round((road / 24) * 60 + 12)
  if (byMetro <= byTaxi * 1.25) {
    return { minutes: byMetro, note: `地铁约 ${byMetro} 分钟（含换乘与步行）` }
  }
  return {
    minutes: byTaxi,
    note: `打车约 ${byTaxi} 分钟`,
  }
}
