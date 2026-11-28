<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TabBar from '@/components/TabBar.vue'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const { toast } = useToast()
const showTabBar = computed(() => Boolean(route.meta.tab))
</script>

<template>
  <RouterView v-slot="{ Component }">
    <Transition name="fade" mode="out-in">
      <component :is="Component" />
    </Transition>
  </RouterView>

  <TabBar v-if="showTabBar" />

  <Transition name="toast">
    <div v-if="toast.show" class="toast">{{ toast.message }}</div>
  </Transition>
</template>
