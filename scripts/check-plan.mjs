/**
 * 行程算法校验：直接跑 buildPlan，检查天数分配与时间轴。
 * 用法：node scripts/check-plan.mjs
 */
import { buildPlan, planToText } from '../.tmp/plan.mjs'

const cases = [
  {
    title: '中轴线 4 个 + 长城 1 个，排 2 天',
    ids: ['forbidden-city', 'tiananmen', 'temple-of-heaven', 'jingshan-park', 'great-wall'],
    days: 2,
  },
  {
    title: '跨 4 个区排 2 天',
    ids: ['forbidden-city', 'great-wall', 'summer-palace', 'zizhuyuan', 'nanluoguxiang'],
    days: 2,
  },
  {
    title: '单天',
    ids: ['forbidden-city', 'temple-of-heaven'],
    days: 1,
  },
]

for (const c of cases) {
  const plan = buildPlan(c.ids, c.days)
  console.log(`\n=== ${c.title} ===`)
  console.log(planToText(plan))
  console.log(
    '各天景点数:',
    plan.days.map((d) => `${d.day}天 ${d.stops.length}个(${d.stops.map((s) => s.spot.zone).join('/')})`),
    '| 总时长',
    plan.totalHours,
    '| 总门票',
    plan.totalTicket,
    '| 超载',
    plan.overloaded,
  )
}
