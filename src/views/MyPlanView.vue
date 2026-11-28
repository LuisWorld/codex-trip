<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Copy, Download, Pencil, Trash2 } from 'lucide-vue-next'
import EmptyState from '@/components/EmptyState.vue'
import { usePlanStore } from '@/stores/plan'
import { useFavoriteStore } from '@/stores/favorite'
import { useToast } from '@/composables/useToast'
import { planToText } from '@/utils/plan'
import { spots } from '@/mock'

const router = useRouter()
const planStore = usePlanStore()
const favorite = useFavoriteStore()
const { showToast } = useToast()

const plan = computed(() => planStore.result)
const text = computed(() => planToText(plan.value))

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

function clearAll() {
  planStore.clear()
  showToast('已清空行程')
}

function favoriteName(id: string): string {
  return spots.find((s) => s.id === id)?.name ?? id
}

function favoriteZone(id: string): string {
  return spots.find((s) => s.id === id)?.zone ?? ''
}
</script>

<template>
  <div class="page">
    <header class="head">
      <h1>我的行程</h1>
      <p>行程自动保存在本机，刷新页面不会丢失</p>
    </header>

    <template v-if="plan.days.length">
      <div class="summary card">
        <div class="sum-item">
          <span class="v">{{ plan.days.length }}</span>
          <span class="l">天</span>
        </div>
        <div class="sum-item">
          <span class="v">{{ planStore.selectedIds.length }}</span>
          <span class="l">个景点</span>
        </div>
        <div class="sum-item">
          <span class="v">{{ plan.totalHours }}</span>
          <span class="l">小时</span>
        </div>
        <div class="sum-item">
          <span class="v">{{ plan.totalTicket }}</span>
          <span class="l">元门票</span>
        </div>
      </div>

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
                {{ stop.spot.ticket === 0 ? '免费' : `¥${stop.spot.ticket}` }}
              </span>
              <span v-if="i > 0" class="travel">{{ stop.travelNote }}</span>
            </div>
          </li>
        </ol>
      </div>

      <div class="actions">
        <button class="btn btn-ghost" @click="router.push('/plan')">
          <Pencil :size="15" /> 编辑
        </button>
        <button class="btn btn-ghost" @click="copyText">
          <Copy :size="15" /> 复制
        </button>
        <button class="btn btn-ghost" @click="download">
          <Download :size="15" /> 导出
        </button>
        <button class="btn btn-ghost danger" @click="clearAll">
          <Trash2 :size="15" /> 清空
        </button>
      </div>
    </template>

    <EmptyState
      v-else
      title="还没有保存的行程"
      desc="去行程规划页挑几个景点，安排你的北京之旅"
      action-text="去规划行程"
      @action="router.push('/plan')"
    />

    <section v-if="favorite.count" class="fav-block">
      <div class="section-title">
        <span>我收藏的景点</span>
        <span class="more">{{ favorite.count }} 个</span>
      </div>
      <div class="fav-list">
        <RouterLink
          v-for="id in favorite.ids"
          :key="id"
          :to="`/spot/${id}`"
          class="fav-item card"
        >
          <span class="fav-name">{{ favoriteName(id) }}</span>
          <span class="fav-zone">{{ favoriteZone(id) }}</span>
        </RouterLink>
      </div>
    </section>

    <RouterLink to="/tips" class="tips-link card">
      实用贴士：预约、交通、季节建议 →
    </RouterLink>
  </div>
</template>

<style scoped>
.head {
  padding: 18px 0 10px;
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

.summary {
  display: flex;
  padding: 14px 0;
  margin-bottom: 12px;
}

.sum-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.sum-item .v {
  font-size: 18px;
  font-weight: 600;
}

.sum-item .l {
  font-size: 11px;
  color: var(--c-text-3);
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
  gap: 6px;
  margin: 4px 0 16px;
}

.actions .btn {
  flex: 1;
  height: 40px;
  padding: 0 4px;
  font-size: 12px;
}

.danger {
  color: var(--c-primary);
}

.fav-block {
  margin-bottom: 12px;
}

.fav-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.fav-item {
  display: flex;
  flex-direction: column;
  padding: 8px 12px;
}

.fav-name {
  font-size: 14px;
  font-weight: 500;
}

.fav-zone {
  font-size: 11px;
  color: var(--c-text-3);
}

.tips-link {
  display: block;
  padding: 12px 14px;
  font-size: 13px;
  color: var(--c-secondary);
}
</style>
