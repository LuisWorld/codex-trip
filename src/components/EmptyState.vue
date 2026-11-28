<script setup lang="ts">
import { SearchX } from 'lucide-vue-next'

defineProps<{
  title: string
  desc?: string
  actionText?: string
}>()

const emit = defineEmits<{
  (e: 'action'): void
}>()
</script>

<template>
  <div class="empty">
    <SearchX :size="40" :stroke-width="1.4" color="#c9c9c9" />
    <p class="title">{{ title }}</p>
    <p v-if="desc" class="desc">{{ desc }}</p>
    <button v-if="actionText" class="btn btn-ghost" @click="emit('action')">
      {{ actionText }}
    </button>
  </div>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 48px 24px;
  text-align: center;
}

.title {
  margin: 6px 0 0;
  font-size: 15px;
  font-weight: 500;
}

.desc {
  margin: 0;
  font-size: 13px;
  color: var(--c-text-3);
}

.btn {
  margin-top: 10px;
  height: 38px;
  font-size: 14px;
}
</style>
