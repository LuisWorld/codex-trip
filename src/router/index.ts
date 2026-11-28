import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { tab: 'home', title: '北京旅行攻略' },
  },
  {
    path: '/category',
    name: 'category',
    component: () => import('@/views/CategoryView.vue'),
    meta: { tab: 'category', title: '分类浏览 · 北京旅行攻略' },
  },
  {
    path: '/spot/:id',
    name: 'spot-detail',
    component: () => import('@/views/SpotDetailView.vue'),
    meta: { title: '景点详情 · 北京旅行攻略' },
  },
  {
    path: '/plan',
    name: 'plan',
    component: () => import('@/views/PlanView.vue'),
    meta: { tab: 'plan', title: '行程规划 · 北京旅行攻略' },
  },
  {
    path: '/my-plan',
    name: 'my-plan',
    component: () => import('@/views/MyPlanView.vue'),
    meta: { tab: 'plan', title: '我的行程 · 北京旅行攻略' },
  },
  {
    path: '/tips',
    name: 'tips',
    component: () => import('@/views/TipsView.vue'),
    meta: { tab: 'my', title: '实用贴士 · 北京旅行攻略' },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const title = (to.meta.title as string) || '北京旅行攻略'
  document.title = title
})

export default router
