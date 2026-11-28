<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { categoryMap, categories, mockApi } from '@/mock'
import SpotCard from '@/components/SpotCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import { useFavoriteStore } from '@/stores/favorite'
import { useToast } from '@/composables/useToast'
import type { Spot, SpotCategory } from '@/types/spot'

const route = useRoute()
const favorite = useFavoriteStore()
const { showToast } = useToast()

const current = ref<SpotCategory | 'all'>((route.query.cat as SpotCategory) || 'all')
const list = ref<Spot[]>([])
const loading = ref(true)

const grouped = computed(() =>
  categories
    .filter((c) => c.key !== 'all' && (current.value === 'all' || c.key === current.value))
    .map((c) => ({
      category: c,
      items: list.value.filter((s) => s.category === c.key),
    }))
    .filter((g) => g.items.length > 0),
)

const heading = computed(() =>
  current.value === 'all' ? '全部分类' : categoryMap[current.value].label,
)

onMounted(async () => {
  loading.value = true
  list.value = await mockApi.getSpots({ sort: 'rating' })
  loading.value = false
})

watch(
  () => route.query.cat,
  (cat) => {
    current.value = (cat as SpotCategory) || 'all'
  },
)

function toggleFavorite(id: string) {
  const added = favorite.toggle(id)
  showToast(added ? '已加入收藏' : '已取消收藏')
}
</script>

<template>
  <div class="page">
    <header class="head">
      <h1>{{ heading }}</h1>
      <p>按类型浏览北京 {{ list.length }} 个精选景点</p>
    </header>

    <div class="chips">
      <RouterLink
        v-for="c in categories"
        :key="c.key"
        :to="{ path: '/category', query: c.key === 'all' ? {} : { cat: c.key } }"
        class="chip"
        :class="{ on: current === c.key }"
      >
        {{ c.label }}
      </RouterLink>
    </div>

    <div v-if="loading" class="loading">加载中…</div>

    <template v-else>
      <section v-for="g in grouped" :key="g.category.key" class="group">
        <div class="section-title">
          <span>{{ g.category.label }}</span>
          <span class="more">{{ g.items.length }} 个</span>
        </div>
        <SpotCard
          v-for="spot in g.items"
          :key="spot.id"
          :spot="spot"
          :favorite="favorite.isFavorite(spot.id)"
          @favorite="toggleFavorite"
        />
      </section>

      <EmptyState
        v-if="!grouped.length"
        title="该分类下暂时没有内容"
        desc="换个分类看看"
        action-text="查看全部"
        @action="$router.push({ path: '/category' })"
      />
    </template>
  </div>
</template>

<style scoped>
.head {
  padding: 18px 0 4px;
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

.chips {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding: 12px 0 6px;
  scrollbar-width: none;
}

.chips::-webkit-scrollbar {
  display: none;
}

.chip {
  flex: 0 0 auto;
  padding: 5px 12px;
  font-size: 13px;
  color: var(--c-text-2);
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: 999px;
}

.chip.on {
  color: #fff;
  background: var(--c-primary);
  border-color: var(--c-primary);
}

.group {
  margin-bottom: 8px;
}

.loading {
  padding: 40px 0;
  text-align: center;
  color: var(--c-text-3);
  font-size: 14px;
}
</style>
