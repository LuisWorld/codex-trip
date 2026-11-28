<script setup lang="ts">
import { Heart, Ticket } from 'lucide-vue-next'
import RateStars from './RateStars.vue'
import TagPill from './TagPill.vue'
import type { Spot } from '@/types/spot'
import { placeholderImage } from '@/utils/placeholder'

const props = defineProps<{
  spot: Spot
  favorite?: boolean
}>()

const emit = defineEmits<{
  (e: 'favorite', id: string): void
}>()

function onImgError(e: Event) {
  const el = e.target as HTMLImageElement
  if (el.dataset.fallback) return
  el.dataset.fallback = '1'
  el.src = placeholderImage(props.spot.name, props.spot.category, true)
}
</script>

<template>
  <article class="spot-card card">
    <RouterLink :to="`/spot/${spot.id}`" class="link">
      <div class="cover">
        <img :src="spot.images[0]" :alt="spot.name" loading="lazy" @error="onImgError" />
        <span v-if="spot.ticket === 0" class="free-badge">免费</span>
      </div>
      <div class="info">
        <div class="title-row">
          <h3 class="name">{{ spot.name }}</h3>
          <RateStars :rating="spot.rating" :count="spot.ratingCount" />
        </div>
        <p class="en">{{ spot.nameEn }}</p>
        <div class="meta-row">
          <span class="ticket">
            <Ticket :size="13" />
            {{ spot.ticket === 0 ? '免费' : `¥${spot.ticket} 起` }}
          </span>
          <span class="dot">·</span>
          <span>{{ spot.duration }} 小时</span>
          <span class="dot">·</span>
          <span>{{ spot.zone }}</span>
        </div>
        <div class="tags">
          <TagPill v-for="t in spot.tags.slice(0, 2)" :key="t" :text="t" tone="primary" />
        </div>
      </div>
    </RouterLink>
    <button
      class="fav-btn"
      :class="{ on: favorite }"
      :title="favorite ? '取消收藏' : '收藏'"
      :aria-label="favorite ? '取消收藏' : '收藏'"
      @click.stop="emit('favorite', spot.id)"
    >
      <Heart :size="16" :fill="favorite ? 'currentColor' : 'none'" />
    </button>
  </article>
</template>

<style scoped>
.spot-card {
  position: relative;
  display: flex;
  overflow: hidden;
  margin-bottom: var(--gap);
}

.link {
  display: flex;
  gap: 10px;
  padding: 10px;
  flex: 1;
  min-width: 0;
}

.cover {
  position: relative;
  flex: 0 0 108px;
  aspect-ratio: 4 / 3;
  border-radius: 6px;
  overflow: hidden;
  background: linear-gradient(135deg, #e8d9c9, #c9b8a4);
}

.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.free-badge {
  position: absolute;
  left: 0;
  bottom: 0;
  padding: 0 6px;
  font-size: 11px;
  line-height: 18px;
  color: #fff;
  background: rgba(31, 78, 121, 0.88);
  border-top-right-radius: 6px;
}

.info {
  flex: 1;
  min-width: 0;
}

.title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.name {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.en {
  margin: 1px 0 6px;
  font-size: 11px;
  color: var(--c-text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--c-text-2);
}

.ticket {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--c-primary);
  font-weight: 500;
}

.dot {
  color: var(--c-text-3);
}

.tags {
  display: flex;
  gap: 5px;
  margin-top: 6px;
}

.fav-btn {
  position: absolute;
  top: 10px;
  right: 10px;
}
</style>
