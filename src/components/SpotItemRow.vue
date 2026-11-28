<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import type { Spot } from '@/types/spot'

defineProps<{
  spot: Spot
  checked: boolean
}>()

const emit = defineEmits<{
  (e: 'toggle', id: string): void
}>()
</script>

<template>
  <button class="row-item" :class="{ checked }" @click="emit('toggle', spot.id)">
    <span class="box">
      <Check v-if="checked" :size="13" :stroke-width="3" />
    </span>
    <span class="body">
      <span class="name">{{ spot.name }}</span>
      <span class="sub">
        {{ spot.zone }} · {{ spot.duration }}h ·
        {{ spot.ticket === 0 ? '免费' : `¥${spot.ticket}` }} · {{ spot.rating.toFixed(1) }} 分
      </span>
    </span>
  </button>
</template>

<style scoped>
.row-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  background: #fff;
  border-bottom: 1px solid var(--c-border);
  text-align: left;
}

.row-item:first-child {
  border-radius: var(--radius) var(--radius) 0 0;
}

.row-item:last-child {
  border-bottom: none;
  border-radius: 0 0 var(--radius) var(--radius);
}

.box {
  flex: 0 0 20px;
  width: 20px;
  height: 20px;
  border: 1.5px solid var(--c-border);
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  transition: all 0.15s ease;
}

.checked .box {
  background: var(--c-primary);
  border-color: var(--c-primary);
}

.body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.name {
  font-size: 14px;
  font-weight: 500;
}

.sub {
  font-size: 11px;
  color: var(--c-text-3);
}
</style>
