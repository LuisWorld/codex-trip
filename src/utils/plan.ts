import { spots } from '@/mock'
import { distanceKm, travelBetween } from './geo'
import type { DayPlan, PlanResult, PlanStop, Spot, Zone } from '@/types/spot'

const START_HOUR = 9
const BUFFER_HOURS = 0.5
const FAR_KM = 15 // 与其他景点距离超过该值，视为需要单独占一天
const MAX_PER_DAY = 5

function fmtTime(hours: number): string {
  const total = Math.round(hours * 60)
  const h = Math.floor(total / 60) % 24
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function zoneOrder(zone: Zone): number {
  return ['中轴线', '城北', '城东', '城西', '城西南'].indexOf(zone)
}

/** 组内按最近邻排序，减少折返 */
function orderByTravel(list: Spot[]): Spot[] {
  if (list.length < 3) return [...list]
  const pool = [...list]
  // 以距离其他景点平均最远的点作为起点（最靠外的一站先走）
  let startIdx = 0
  let best = Infinity
  pool.forEach((s, i) => {
    const avg =
      pool.reduce((sum, o) => sum + (o === s ? 0 : distanceKm(s, o)), 0) /
      Math.max(1, pool.length - 1)
    if (avg < best) {
      best = avg
      startIdx = i
    }
  })
  const ordered = [pool.splice(startIdx, 1)[0]]
  while (pool.length) {
    const last = ordered[ordered.length - 1]
    let nearest = 0
    pool.forEach((p, i) => {
      if (distanceKm(last, p) < distanceKm(last, pool[nearest])) nearest = i
    })
    ordered.push(pool.splice(nearest, 1)[0])
  }
  return ordered
}

/** 按地理分区把选中的景点分配到指定天数 */
function distribute(list: Spot[], days: number): Spot[][] {
  const buckets: Spot[][] = Array.from({ length: days }, () => [])

  const byZone = new Map<Zone, Spot[]>()
  for (const spot of list) {
    const arr = byZone.get(spot.zone) ?? []
    arr.push(spot)
    byZone.set(spot.zone, arr)
  }
  const zoneGroups = [...byZone.entries()]
    .sort((a, b) => b[1].length - a[1].length || zoneOrder(a[0]) - zoneOrder(b[0]))
    .map(([zone, arr]) => ({
      zone,
      spots: orderByTravel(arr.sort((x, y) => y.rating - x.rating)),
    }))

  // 距离其他景点很远的组（多为长城）优先独占一天
  const farGroups: typeof zoneGroups = []
  const nearGroups: typeof zoneGroups = []
  for (const group of zoneGroups) {
    const others = list.filter((s) => s.zone !== group.zone)
    const minDist = others.length
      ? Math.min(
          ...group.spots.map((s) => Math.min(...others.map((o) => distanceKm(s, o)))),
        )
      : Infinity
    ;(minDist > FAR_KM ? farGroups : nearGroups).push(group)
  }

  let dayIndex = 0
  for (const group of farGroups) {
    if (dayIndex < buckets.length) {
      buckets[dayIndex].push(...group.spots)
      dayIndex += 1
    } else {
      const lightest = buckets.reduce(
        (best, _b, i) => (_b.length < buckets[best].length ? i : best),
        0,
      )
      buckets[lightest].push(...group.spots)
    }
  }

  // 剩余景点优先塞进还没有远距离景点的那几天
  const freeDays = buckets.map((_b, i) => (i >= dayIndex ? i : -1)).filter((i) => i >= 0)
  for (const group of nearGroups) {
    const candidates = freeDays.length ? freeDays : buckets.map((_, i) => i)
    const target = candidates.reduce((best, i) =>
      buckets[i].length < buckets[best].length ? i : best,
    )
    buckets[target].push(...group.spots)
  }
  return buckets.map((b) => b.sort((x, y) => zoneOrder(x.zone) - zoneOrder(y.zone)))
}

export function buildPlan(ids: string[], days: number): PlanResult {
  const picked = ids
    .map((id) => spots.find((s) => s.id === id))
    .filter((s): s is Spot => Boolean(s))
    .sort((a, b) => b.rating - a.rating)

  if (!picked.length) {
    return { days: [], totalHours: 0, totalTicket: 0, overloaded: false, lateDay: false }
  }

  const dayCount = Math.max(1, Math.min(days, picked.length))
  const buckets = distribute(picked, dayCount)

  const dayPlans: DayPlan[] = buckets.map((bucket, index) => {
    const stops: PlanStop[] = []
    let cursor = START_HOUR
    let travelMinutes = 0
    bucket.forEach((spot, i) => {
      const prev = i > 0 ? bucket[i - 1] : null
      if (prev) {
        const leg = travelBetween(prev, spot)
        travelMinutes += leg.minutes
        cursor += leg.minutes / 60
      }
      stops.push({
        spot,
        time: fmtTime(cursor),
        travelNote: prev ? travelBetween(prev, spot).note : '当日起点',
      })
      cursor += spot.duration
      if (i < bucket.length - 1) cursor += BUFFER_HOURS
    })
    const totalHours = Number(
      stops.reduce((sum, s) => sum + s.spot.duration, 0).toFixed(1),
    )
    return {
      day: index + 1,
      title: `第 ${index + 1} 天`,
      stops,
      totalHours,
      travelMinutes,
      totalTicket: bucket.reduce((sum, s) => sum + s.ticket, 0),
    }
  })

  return {
    days: dayPlans,
    totalHours: Number(dayPlans.reduce((sum, d) => sum + d.totalHours, 0).toFixed(1)),
    totalTicket: dayPlans.reduce((sum, d) => sum + d.totalTicket, 0),
    overloaded: dayPlans.some((d) => d.stops.length > MAX_PER_DAY),
    lateDay: dayPlans.some((d) => {
      const last = d.stops[d.stops.length - 1]
      if (!last) return false
      const [h, m] = last.time.split(':').map(Number)
      return h + m / 60 > 19
    }),
  }
}

export function planToText(plan: PlanResult, city = '北京'): string {
  if (!plan.days.length) return `${city}行程还没有内容`
  const lines: string[] = [`【${city}行程安排】`, '']
  for (const day of plan.days) {
    lines.push(`${day.title}（${day.stops.length} 个景点，路上约 ${day.travelMinutes} 分钟）`)
    day.stops.forEach((stop, i) => {
      lines.push(`  ${stop.time}  ${stop.spot.name}`)
      if (i > 0) lines.push(`        交通：${stop.travelNote}`)
    })
    lines.push('')
  }
  const travel = plan.days.reduce((sum, d) => sum + d.travelMinutes, 0)
  lines.push(
    `合计：游玩 ${plan.totalHours} 小时，路途 ${Math.round((travel / 60) * 10) / 10} 小时，门票约 ${plan.totalTicket} 元`,
  )
  return lines.join('\n')
}
