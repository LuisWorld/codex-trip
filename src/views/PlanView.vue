<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { CalendarDays, Clock3, Copy, Download, Ticket, Trash2 } from 'lucide-vue-next'
import SpotItemRow from '@/components/SpotItemRow.vue'
import EmptyState from '@/components/EmptyState.vue'
import { spots } from '@/mock'
import { usePlanStore } from '@/stores/plan'
import { useToast } from '@/composables/useToast'
import { planToText } from '@/utils/plan'

const router = useRouter()
const planStore = usePlanStore()
const { showToast } = useToast()

const dayOptions = [1, 2, 3]
const keyword = ref('')

const filtered = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return spots
  return spots.filter((s) =>
    [s.name, s.nameEn, s.pinyin, s.zone, ...(s.aliases ?? [])]
      .join(' ')
      .toLowerCase()
      .includes(k),
  )
})

const plan = computed(() => planStore.result)
const text = computed(() => planToText(plan.value))

function toggle(id: string) {
  const added = planStore.toggle(id)
  showToast(added ? '已加入行程' : '已移出行程')
}

async function copyText() {
  try {
    await navigator.clipboard.writeText(text.value)
    showToast('行程已复制到剪贴板')
  } catch {
    showToast('复制失败，请手动选择文本')
  }
}

function download() {
  const blob = new Blob([text.value], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = '北京行程.txt'
  a.click()
  URL.revokeObjectURL(url)
  showToast('已导出行程文件')
}
</script>

<template>
  <div class="page plan-page">
    <header class="head">
      <h1>行程规划</h1>
      <p>勾选想去的景点，按地理位置自动排成顺路的一天</p>
    </header>

    <section class="block">
      <div class="section-title">
        <span>1 · 选择景点</span>
        <span class="more">已选 {{ planStore.selectedIds.length }} 个</span>
      </div>
      <input v-model="keyword" class="kw" type="search" placeholder="搜索景点名或拼音" />
      <div class="list card">
        <SpotItemRow
          v-for="s in filtered"
          :key="s.id"
          :spot="s"
          :checked="planStore.has(s.id)"
          @toggle="toggle"
        />
      </div>
    </section>

    <section class="block">
      <div class="section-title"><span>2 · 选择天数</span></div>
      <div class="seg">
        <button
          v-for="d in dayOptions"
          :key="d"
          class="seg-btn"
          :class="{ on: planStore.days === d }"
          @click="planStore.days = d"
        >
          {{ d }} 天
        </button>
      </div>
    </section>

    <section class="block">
      <div class="section-title">
        <span>3 · 我的行程</span>
        <span v-if="plan.days.length" class="more">
          共 {{ plan.totalHours }}h · 门票 ¥{{ plan.totalTicket }}
        </span>
      </div>

      <div v-if="plan.days.length" class="stats-row">
        <div class="stat card">
          <CalendarDays :size="16" />
          <span>{{ plan.days.length }} 天</span>
        </div>
        <div class="stat card">
          <Clock3 :size="16" />
          <span>{{ plan.totalHours }} 小时</span>
        </div>
        <div class="stat card">
          <Ticket :size="16" />
          <span>¥{{ plan.totalTicket }}</span>
        </div>
      </div>

      <p v-if="plan.overloaded" class="warn">
        有某一天景点超过 5 个，建议增加到 3 天或减少选择。
      </p>
      <p v-if="plan.lateDay" class="warn">
        有某一天结束时间超过 19:00，建议拆成更多天，或去掉距离较远的景点。
      </p>

      <div v-for="day in plan.days" :key="day.day" class="day card">
        <div class="day-head">
          <span class="day-title">{{ day.title }}</span>
          <span class="day-sub">
            {{ day.stops.length }} 个景点 · 游玩 {{ day.totalHours }}h · 路上
            {{ Math.round(day.travelMinutes) }}min
          </span>
        </div>
        <ol class="timeline">
          <li v-for="(stop, i) in day.stops" :key="stop.spot.id">
            <span class="time">{{ stop.time }}</span>
            <div class="node">
              <span class="dot"></span>
              <span v-if="i < day.stops.length - 1" class="line"></span>
            </div>
            <div class="stop">
              <RouterLink :to="`/spot/${stop.spot.id}`" class="stop-name">
                {{ stop.spot.name }}
              </RouterLink>
              <span class="stop-meta">
                {{ stop.spot.duration }}h ·
                {{ stop.spot.ticket === 0 ? '免费' : `¥${stop.spot.ticket}` }} ·
                {{ stop.spot.zone }}
              </span>
              <span v-if="i > 0" class="travel">{{ stop.travelNote }}</span>
            </div>
          </li>
        </ol>
      </div>

      <div class="actions">
        <button class="btn btn-ghost" @click="copyText">
          <Copy :size="15" /> 复制行程
        </button>
        <button class="btn btn-ghost" @click="download">
          <Download :size="15" /> 导出文本
        </button>
        <button class="btn btn-ghost danger" @click="planStore.clear()">
          <Trash2 :size="15" /> 清空
        </button>
      </div>

      <button class="btn btn-primary my-btn" @click="router.push('/my-plan')">
        查看我的行程
      </button>
    </section>

    <EmptyState
      v-if="!plan.days.length"
      title="还没有选择景点"
      desc="在上方勾选感兴趣的景点，就会自动生成行程"
    />
  </div>
</template>

<style scoped>
.head {
  padding: 18px 0 6px;
}

.head h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.head p {
  margin: 2px 0 0;
  font-size: 13px;
  color: var(--c-text-3);
}

.block {
  margin-bottom: 8px;
}

.kw {
  width: 100%;
  height: 38px;
  padding: 0 12px;
  margin-bottom: 8px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius);
  font-size: 14px;
  outline: none;
  background: #fff;
}

.list {
  overflow: hidden;
}

.seg {
  display: flex;
  gap: 6px;
}

.seg-btn {
  flex: 1;
  height: 38px;
  font-size: 14px;
  color: var(--c-text-2);
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: var(--radius);
}

.seg-btn.on {
  color: #fff;
  background: var(--c-primary);
  border-color: var(--c-primary);
}

.stats-row {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.stat {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 9px 0;
  font-size: 13px;
  color: var(--c-text-2);
}

.warn {
  margin: 0 0 10px;
  padding: 8px 10px;
  font-size: 12px;
  color: #9a7326;
  background: #fdf5e7;
  border-radius: var(--radius);
}

.day {
  margin-bottom: 10px;
  padding: 12px 14px;
}

.day-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--c-border);
}

.day-title {
  font-size: 15px;
  font-weight: 600;
}

.day-sub {
  font-size: 12px;
  color: var(--c-text-3);
}

.timeline {
  margin: 0;
  padding: 10px 0 0;
  list-style: none;
}

.timeline li {
  display: flex;
  gap: 8px;
}

.time {
  flex: 0 0 40px;
  padding-top: 1px;
  font-size: 13px;
  font-weight: 600;
  color: var(--c-primary);
}

.node {
  position: relative;
  flex: 0 0 10px;
  display: flex;
  justify-content: center;
}

.node .dot {
  width: 8px;
  height: 8px;
  margin-top: 6px;
  border-radius: 50%;
  background: var(--c-primary);
}

.node .line {
  position: absolute;
  top: 16px;
  bottom: -4px;
  width: 1.5px;
  background: var(--c-border);
}

.stop {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding-bottom: 14px;
}

.stop-name {
  font-size: 14px;
  font-weight: 500;
}

.stop-meta {
  font-size: 11px;
  color: var(--c-text-3);
}

.travel {
  margin-top: 3px;
  font-size: 11px;
  color: var(--c-secondary);
}

.actions {
  display: flex;
  gap: 8px;
  margin: 12px 0;
}

.actions .btn {
  flex: 1;
  height: 40px;
  padding: 0 6px;
  font-size: 13px;
}

.danger {
  color: var(--c-primary);
}

.my-btn {
  width: 100%;
}
</style>
