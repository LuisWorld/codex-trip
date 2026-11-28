<script setup lang="ts">
import { Star } from 'lucide-vue-next'

defineProps<{
  rating: number
  count?: number
  size?: number
}>()
</script>

<template>
  <span class="rate">
    <Star :size="size ?? 13" fill="#d4a24c" color="#d4a24c" />
    <span class="num">{{ rating.toFixed(1) }}</span>
    <span v-if="count !== undefined" class="cnt">{{
      count >= 10000 ? `${(count / 10000).toFixed(1)}万` : count
    }}</span>
  </span>
</template>

<style scoped>
.rate {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 13px;
  color: var(--c-text-2);
}

.num {
  font-weight: 600;
  color: var(--c-text);
}

.cnt {
  color: var(--c-text-3);
  font-size: 12px;
}
</style>
