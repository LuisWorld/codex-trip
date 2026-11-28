<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Grid2x2, Compass, Route, User } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const items = [
  { key: 'home', label: '首页', icon: Grid2x2, path: '/' },
  { key: 'category', label: '分类', icon: Compass, path: '/category' },
  { key: 'plan', label: '行程', icon: Route, path: '/plan' },
  { key: 'my', label: '我的', icon: User, path: '/my-plan' },
]

const active = computed(() => route.meta.tab as string | undefined)

function go(path: string) {
  if (route.path !== path) router.push(path)
}
</script>

<template>
  <nav class="tabbar">
    <button
      v-for="item in items"
      :key="item.key"
      class="tab"
      :class="{ on: active === item.key }"
      :title="item.label"
      @click="go(item.path)"
    >
      <component :is="item.icon" :size="20" :stroke-width="1.8" />
      <span>{{ item.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.tabbar {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  bottom: 0;
  width: 100%;
  max-width: 480px;
  height: calc(var(--tabbar-h) + var(--safe-bottom));
  padding-bottom: var(--safe-bottom);
  display: flex;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  border-top: 1px solid var(--c-border);
  z-index: 80;
}

.tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  font-size: 11px;
  color: var(--c-text-3);
  transition: color 0.15s ease;
}

.tab.on {
  color: var(--c-primary);
}
</style>
