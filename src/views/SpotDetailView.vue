<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  Bus,
  Car,
  Clock,
  Footprints,
  Heart,
  MapPin,
  Phone,
  Ticket,
  Train,
  Check,
} from 'lucide-vue-next'
import { mockApi } from '@/mock'
import RateStars from '@/components/RateStars.vue'
import TagPill from '@/components/TagPill.vue'
import { useFavoriteStore } from '@/stores/favorite'
import { usePlanStore } from '@/stores/plan'
import { useToast } from '@/composables/useToast'
import type { Spot } from '@/types/spot'
import { placeholderImage } from '@/utils/placeholder'

const route = useRoute()
const router = useRouter()
const favorite = useFavoriteStore()
const planStore = usePlanStore()
const { showToast } = useToast()

const spot = ref<Spot | null>(null)
const related = ref<Spot[]>([])
const activeImage = ref(0)

const isFav = computed(() => (spot.value ? favorite.isFavorite(spot.value.id) : false))
const inPlan = computed(() => (spot.value ? planStore.has(spot.value.id) : false))

async function load(id: string) {
  spot.value = await mockApi.getSpotDetail(id)
  related.value = await mockApi.getRelated(id)
  activeImage.value = 0
}

watch(
  () => route.params.id,
  (id) => {
    if (typeof id === 'string') load(id)
  },
  { immediate: true },
)

function toggleFav() {
  if (!spot.value) return
  const added = favorite.toggle(spot.value.id)
  showToast(added ? '已加入收藏' : '已取消收藏')
}

function togglePlan() {
  if (!spot.value) return
  const added = planStore.toggle(spot.value.id)
  showToast(added ? '已加入行程' : '已从行程移除')
}

function onImgError(e: Event) {
  const el = e.target as HTMLImageElement
  if (el.dataset.fallback) return
  el.dataset.fallback = '1'
  if (!spot.value) return
  el.src = placeholderImage(spot.value.name, spot.value.category)
}

function onRelatedError(e: Event, target: Spot) {
  const el = e.target as HTMLImageElement
  if (el.dataset.fallback) return
  el.dataset.fallback = '1'
  el.src = placeholderImage(target.name, target.category, true)
}
</script>

<template>
  <div v-if="spot" class="detail">
    <div class="gallery">
      <img
        v-for="(img, i) in spot.images"
        v-show="i === activeImage"
        :key="img"
        :src="img"
        :alt="spot.name"
        class="g-img"
        @error="onImgError"
      />
      <button class="back" title="返回" @click="router.back()">
        <ArrowLeft :size="19" />
      </button>
      <button class="fav-btn" :class="{ on: isFav }" :title="isFav ? '取消收藏' : '收藏'" @click="toggleFav">
        <Heart :size="17" :fill="isFav ? 'currentColor' : 'none'" />
      </button>
      <div v-if="spot.images.length > 1" class="dots">
        <span
          v-for="(_, i) in spot.images"
          :key="i"
          class="dot"
          :class="{ on: i === activeImage }"
          @click="activeImage = i"
        ></span>
      </div>
    </div>

    <div class="page body">
      <header class="title">
        <h1>{{ spot.name }}</h1>
        <p class="en">{{ spot.nameEn }}</p>
        <RateStars :rating="spot.rating" :count="spot.ratingCount" :size="14" />
      </header>

      <ul class="facts card">
        <li>
          <Ticket :size="15" class="ico" />
          <div>
            <span class="k">门票</span>
            <span class="v">{{ spot.ticket === 0 ? '免费' : `¥${spot.ticket}` }} · {{ spot.ticketNote }}</span>
          </div>
        </li>
        <li>
          <Clock :size="15" class="ico" />
          <div>
            <span class="k">开放时间</span>
            <span class="v">{{ spot.openTime }}</span>
          </div>
        </li>
        <li>
          <MapPin :size="15" class="ico" />
          <div>
            <span class="k">地址</span>
            <span class="v">{{ spot.address }}</span>
          </div>
        </li>
        <li>
          <Footprints :size="15" class="ico" />
          <div>
            <span class="k">建议游玩</span>
            <span class="v">{{ spot.duration }} 小时 · {{ spot.zone }}</span>
          </div>
        </li>
        <li v-if="spot.phone">
          <Phone :size="15" class="ico" />
          <div>
            <span class="k">咨询电话</span>
            <span class="v">{{ spot.phone }}</span>
          </div>
        </li>
      </ul>

      <div class="section-title">亮点</div>
      <div class="highlights">
        <TagPill v-for="h in spot.highlights" :key="h" :text="h" tone="gold" />
      </div>

      <div class="section-title">简介</div>
      <div class="card summary">
        <p v-for="(para, i) in spot.summary.split('\n')" :key="i">{{ para }}</p>
      </div>

      <div class="section-title">实用贴士</div>
      <ul class="card tips">
        <li v-for="(tip, i) in spot.tips" :key="i">
          <span class="idx">{{ i + 1 }}</span>
          <span>{{ tip }}</span>
        </li>
      </ul>

      <div class="section-title">交通指引</div>
      <div class="card transport">
        <p>
          <Train :size="14" />
          <span>{{ spot.subway }}</span>
        </p>
        <p v-if="spot.bus">
          <Bus :size="14" />
          <span>{{ spot.bus }}</span>
        </p>
        <p v-if="spot.taxi">
          <Car :size="14" />
          <span>{{ spot.taxi }}</span>
        </p>
        <p>
          <Footprints :size="14" />
          <span>最佳时段：{{ spot.bestTime }}</span>
        </p>
      </div>

      <div v-if="related.length" class="section-title">附近推荐</div>
      <div v-if="related.length" class="related">
        <RouterLink
          v-for="r in related"
          :key="r.id"
          :to="`/spot/${r.id}`"
          class="rel card"
        >
          <img
            :src="r.images[0]"
            :alt="r.name"
            loading="lazy"
            @error="onRelatedError($event, r)"
          />
          <div class="rel-info">
            <span class="rel-name">{{ r.name }}</span>
            <span class="rel-sub">{{ r.zone }} · {{ r.rating.toFixed(1) }} 分</span>
          </div>
        </RouterLink>
      </div>
    </div>

    <div class="actionbar">
      <button class="btn btn-ghost fav-side" @click="toggleFav">
        <Heart :size="17" :fill="isFav ? 'currentColor' : 'none'" />
        {{ isFav ? '已收藏' : '收藏' }}
      </button>
      <button class="btn btn-primary main" @click="togglePlan">
        <Check v-if="inPlan" :size="17" />
        {{ inPlan ? '已加入行程' : '加入行程' }}
      </button>
    </div>
  </div>

  <div v-else class="page loading">加载中…</div>
</template>

<style scoped>
.detail {
  padding-bottom: calc(64px + var(--safe-bottom));
}

.gallery {
  position: relative;
  height: 40vh;
  min-height: 240px;
  background: linear-gradient(135deg, #e8d9c9, #c9b8a4);
}

.g-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.back,
.fav-btn {
  position: absolute;
  top: 12px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: var(--c-text);
}

.back {
  left: 12px;
}

.fav-btn {
  right: 12px;
}

.fav-btn.on {
  color: var(--c-primary);
}

.dots {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 5px;
}

.dots .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
}

.dots .dot.on {
  background: #fff;
}

.title {
  padding: 16px 0 4px;
}

.title h1 {
  margin: 0;
  font-size: 21px;
  font-weight: 600;
}

.title .en {
  margin: 2px 0 6px;
  font-size: 12px;
  color: var(--c-text-3);
}

.facts {
  margin-top: 12px;
  padding: 4px 14px;
  list-style: none;
}

.facts li {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--c-border);
}

.facts li:last-child {
  border-bottom: none;
}

.facts .ico {
  flex: 0 0 15px;
  margin-top: 3px;
  color: var(--c-primary);
}

.facts div {
  display: flex;
  flex-direction: column;
}

.facts .k {
  font-size: 12px;
  color: var(--c-text-3);
}

.facts .v {
  font-size: 14px;
}

.highlights {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.summary {
  padding: 14px;
}

.summary p {
  margin: 0 0 8px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--c-text-2);
}

.summary p:last-child {
  margin-bottom: 0;
}

.tips {
  margin: 0;
  padding: 12px 14px;
  list-style: none;
}

.tips li {
  display: flex;
  gap: 8px;
  padding: 6px 0;
  font-size: 13px;
  color: var(--c-text-2);
}

.tips .idx {
  flex: 0 0 18px;
  height: 18px;
  margin-top: 2px;
  display: grid;
  place-items: center;
  font-size: 11px;
  color: #fff;
  background: var(--c-gold);
  border-radius: 50%;
}

.transport {
  padding: 12px 14px;
}

.transport p {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 0 8px;
  font-size: 13px;
  color: var(--c-text-2);
}

.transport p:last-child {
  margin-bottom: 0;
}

.transport svg {
  flex: 0 0 14px;
  margin-top: 3px;
  color: var(--c-secondary);
}

.related {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
}

.related::-webkit-scrollbar {
  display: none;
}

.rel {
  flex: 0 0 132px;
  overflow: hidden;
}

.rel img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  background: #eee;
}

.rel-info {
  display: flex;
  flex-direction: column;
  padding: 8px;
}

.rel-name {
  font-size: 14px;
  font-weight: 500;
}

.rel-sub {
  font-size: 11px;
  color: var(--c-text-3);
}

.actionbar {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  bottom: 0;
  width: 100%;
  max-width: 480px;
  display: flex;
  gap: 10px;
  padding: 10px var(--page-x) calc(10px + var(--safe-bottom));
  background: rgba(255, 255, 255, 0.97);
  border-top: 1px solid var(--c-border);
  z-index: 80;
}

.fav-side {
  flex: 0 0 96px;
}

.main {
  flex: 1;
}

.loading {
  padding-top: 80px;
  text-align: center;
  color: var(--c-text-3);
}
</style>
