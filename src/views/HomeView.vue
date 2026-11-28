<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search, SlidersHorizontal } from 'lucide-vue-next'
import SpotCard from '@/components/SpotCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import { categories, mockApi, cityMeta } from '@/mock'
import { useFavoriteStore } from '@/stores/favorite'
import { useToast } from '@/composables/useToast'
import type { SortKey, Spot, SpotCategory } from '@/types/spot'
import { placeholderImage } from '@/utils/placeholder'

const router = useRouter()
const favorite = useFavoriteStore()
const { showToast } = useToast()

const keyword = ref('')
const category = ref<SpotCategory | 'all'>('all')
const sort = ref<SortKey>('recommend')
const onlyFavorite = ref(false)
const list = ref<Spot[]>([])
const loading = ref(true)

const sortOptions: { key: SortKey; label: string }[] = [
  { key: 'recommend', label: '推荐' },
  { key: 'rating', label: '评分' },
  { key: 'price-asc', label: '门票低' },
  { key: 'duration', label: '耗时短' },
]

const shown = computed(() =>
  onlyFavorite.value ? list.value.filter((s) => favorite.isFavorite(s.id)) : list.value,
)

async function load() {
  loading.value = true
  list.value = await mockApi.getSpots({
    category: category.value,
    keyword: keyword.value,
    sort: sort.value,
  })
  loading.value = false
}

onMounted(load)
watch([category, sort], load)

let timer: ReturnType<typeof setTimeout> | undefined
watch(keyword, () => {
  if (timer) clearTimeout(timer)
  timer = setTimeout(load, 220)
})

function pickCategory(key: SpotCategory | 'all') {
  category.value = key
  router.replace({ path: '/', query: key === 'all' ? {} : { cat: key } })
}

function toggleFavorite(id: string) {
  const added = favorite.toggle(id)
  showToast(added ? '已加入收藏' : '已取消收藏')
}

function reset() {
  keyword.value = ''
  category.value = 'all'
  onlyFavorite.value = false
}

function onHeroError(e: Event) {
  const el = e.target as HTMLImageElement
  if (el.dataset.fallback) return
  el.dataset.fallback = '1'
  el.src = placeholderImage('北京', 'landmark')
}
</script>

<template>
  <div class="page home">
    <header class="hero">
      <img :src="cityMeta.heroImage" alt="北京" class="hero-img" @error="onHeroError" />
      <div class="hero-mask"></div>
      <div class="hero-text">
        <h1>北京旅行攻略</h1>
        <p>{{ cityMeta.slogan }}</p>
      </div>
      <div class="stats">
        <div v-for="s in cityMeta.stats" :key="s.label" class="stat">
          <span class="v">{{ s.value }}</span>
          <span class="l">{{ s.label }}</span>
        </div>
      </div>
    </header>

    <div class="search">
      <Search :size="16" color="#999" />
      <input v-model="keyword" type="search" placeholder="搜景点、别名或拼音" />
      <button
        v-if="keyword"
        class="clear"
        title="清空"
        @click="keyword = ''"
      >
        ×
      </button>
    </div>

    <nav class="tabs">
      <button
        v-for="c in categories"
        :key="c.key"
        class="tab"
        :class="{ on: category === c.key }"
        @click="pickCategory(c.key)"
      >
        {{ c.label }}
      </button>
    </nav>

    <div class="sortbar">
      <SlidersHorizontal :size="14" color="#999" />
      <button
        v-for="o in sortOptions"
        :key="o.key"
        class="sort"
        :class="{ on: sort === o.key }"
        @click="sort = o.key"
      >
        {{ o.label }}
      </button>
      <button
        class="sort fav"
        :class="{ on: onlyFavorite }"
        @click="onlyFavorite = !onlyFavorite"
      >
        只看收藏
      </button>
    </div>

    <div v-if="loading" class="loading">加载中…</div>

    <template v-else-if="shown.length">
      <SpotCard
        v-for="spot in shown"
        :key="spot.id"
        :spot="spot"
        :favorite="favorite.isFavorite(spot.id)"
        @favorite="toggleFavorite"
      />
      <p class="end">— 已经到底了，共 {{ shown.length }} 个景点 —</p>
    </template>

    <EmptyState
      v-else
      title="没有找到相关景点"
      desc="换个关键词，或清空筛选条件试试"
      action-text="清空筛选"
      @action="reset"
    />
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  margin: 0 calc(var(--page-x) * -1);
  padding: 0 var(--page-x);
  color: #fff;
  overflow: hidden;
}

.hero-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(20, 20, 20, 0.55), rgba(20, 20, 20, 0.25));
}

.hero-text {
  position: relative;
  padding: 26px 0 14px;
}

.hero-text h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
}

.hero-text p {
  margin: 4px 0 0;
  font-size: 13px;
  opacity: 0.9;
}

.stats {
  position: relative;
  display: flex;
  background: rgba(255, 255, 255, 0.14);
  border-radius: var(--radius);
  margin-bottom: 14px;
  backdrop-filter: blur(4px);
}

.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 0;
}

.stat .v {
  font-size: 16px;
  font-weight: 600;
}

.stat .l {
  font-size: 11px;
  opacity: 0.85;
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 12px;
  margin: 12px 0 10px;
  background: #fff;
  border-radius: var(--radius);
  box-shadow: var(--shadow-card);
}

.search input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  font-size: 14px;
  background: transparent;
}

.clear {
  color: var(--c-text-3);
  font-size: 18px;
  line-height: 1;
  padding: 0 2px;
}

.tabs {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tab {
  flex: 0 0 auto;
  padding: 5px 12px;
  font-size: 13px;
  color: var(--c-text-2);
  background: #fff;
  border-radius: 999px;
  border: 1px solid var(--c-border);
}

.tab.on {
  color: #fff;
  background: var(--c-primary);
  border-color: var(--c-primary);
}

.sortbar {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 10px 0 12px;
  font-size: 12px;
  color: var(--c-text-3);
}

.sort {
  padding: 3px 8px;
  font-size: 12px;
  color: var(--c-text-2);
  border-radius: 6px;
}

.sort.on {
  color: var(--c-primary);
  background: var(--c-primary-soft);
}

.sort.fav {
  margin-left: auto;
}

.loading {
  padding: 40px 0;
  text-align: center;
  color: var(--c-text-3);
  font-size: 14px;
}

.end {
  text-align: center;
  font-size: 12px;
  color: var(--c-text-3);
  padding: 10px 0 4px;
}
</style>
