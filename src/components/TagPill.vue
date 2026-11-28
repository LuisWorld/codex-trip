<script setup lang="ts">
defineProps<{
  text: string
  tone?: 'default' | 'primary' | 'gold'
}>()
</script>

<template>
  <span class="pill" :class="tone ?? 'default'">{{ text }}</span>
</template>

<style scoped>
.pill {
  display: inline-block;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
}

.default {
  background: #f0f0f0;
  color: var(--c-text-2);
}

.primary {
  background: var(--c-primary-soft);
  color: var(--c-primary);
}

.gold {
  background: #fdf5e7;
  color: #9a7326;
}
</style>
