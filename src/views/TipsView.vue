<script setup lang="ts">
import { CalendarRange, ClipboardList, Train, Lightbulb } from 'lucide-vue-next'
import { bookingTips, cityMeta } from '@/mock'

const seasonIcons = [CalendarRange, CalendarRange, CalendarRange]
</script>

<template>
  <div class="page tips-page">
    <header class="head">
      <h1>实用贴士</h1>
      <p>去北京之前值得先知道的几件事</p>
    </header>

    <div class="section-title">
      <span>出行季节</span>
    </div>
    <div class="card season">
      <div v-for="(s, i) in cityMeta.seasons" :key="s.period" class="season-item">
        <component :is="seasonIcons[i]" :size="16" class="s-ico" />
        <div>
          <p class="s-period">{{ s.period }}</p>
          <p class="s-desc">{{ s.desc }}</p>
        </div>
      </div>
    </div>

    <div class="section-title">
      <span>门票预约</span>
      <span class="more">建议提前预约</span>
    </div>
    <div class="card booking">
      <div v-for="b in bookingTips" :key="b.target" class="b-row">
        <div class="b-left">
          <span class="b-name">{{ b.target }}</span>
          <span class="b-channel">{{ b.channel }}</span>
        </div>
        <span class="b-advance">{{ b.advance }}</span>
      </div>
    </div>

    <div class="section-title">
      <span>市内交通</span>
    </div>
    <div class="card transport">
      <div v-for="t in cityMeta.transport" :key="t.title" class="t-row">
        <Train :size="16" class="t-ico" />
        <div>
          <p class="t-title">{{ t.title }}</p>
          <p class="t-desc">{{ t.desc }}</p>
        </div>
      </div>
    </div>

    <div class="section-title">
      <span>通用建议</span>
    </div>
    <ul class="card generic">
      <li v-for="(tip, i) in cityMeta.tips" :key="i">
        <span class="g-idx">
          <Lightbulb :size="13" />
        </span>
        <span>{{ tip }}</span>
      </li>
    </ul>

    <div class="note card">
      <ClipboardList :size="15" />
      <span>本文档数据为演示用 Mock 数据，票价与开放时间以官方公告为准。</span>
    </div>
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

.season,
.booking,
.transport,
.generic {
  padding: 4px 14px;
}

.season-item {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--c-border);
}

.season-item:last-child {
  border-bottom: none;
}

.s-ico {
  flex: 0 0 16px;
  margin-top: 3px;
  color: var(--c-gold);
}

.s-period {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.s-desc {
  margin: 0;
  font-size: 12px;
  color: var(--c-text-3);
}

.b-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--c-border);
}

.b-row:last-child {
  border-bottom: none;
}

.b-left {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.b-name {
  font-size: 14px;
  font-weight: 500;
}

.b-channel {
  font-size: 11px;
  color: var(--c-text-3);
}

.b-advance {
  flex: 0 0 auto;
  font-size: 12px;
  color: var(--c-primary);
  background: var(--c-primary-soft);
  padding: 2px 8px;
  border-radius: 999px;
}

.t-row {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--c-border);
}

.t-row:last-child {
  border-bottom: none;
}

.t-ico {
  flex: 0 0 16px;
  margin-top: 3px;
  color: var(--c-secondary);
}

.t-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.t-desc {
  margin: 0;
  font-size: 12px;
  color: var(--c-text-3);
}

.generic {
  margin: 0;
  list-style: none;
}

.generic li {
  display: flex;
  gap: 8px;
  padding: 8px 0;
  font-size: 13px;
  color: var(--c-text-2);
}

.g-idx {
  flex: 0 0 18px;
  height: 18px;
  margin-top: 2px;
  display: grid;
  place-items: center;
  color: var(--c-gold);
}

.note {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding: 12px 14px;
  font-size: 12px;
  color: var(--c-text-3);
}
</style>
