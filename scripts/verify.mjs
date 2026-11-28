/**
 * 端到端验收脚本：启动本机 Chrome，逐页截图并校验关键交互。
 * 用法：node scripts/verify.mjs [baseUrl]
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const baseUrl = process.argv[2] || 'http://localhost:5173'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const shotDir = join(root, 'shots')
mkdirSync(shotDir, { recursive: true })

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

const browser = await chromium.launch({
  executablePath: chromePath,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
})

const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const page = await context.newPage()

const errors = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
page.on('pageerror', (e) => errors.push(String(e)))

async function shot(name, opts = {}) {
  await page.waitForTimeout(400)
  await page.screenshot({ path: join(shotDir, `${name}.png`), fullPage: !!opts.full })
  console.log(`shot: ${name}`)
}

async function goto(hash, name) {
  await page.goto(`${baseUrl}/#${hash}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  if (name) await shot(name)
}

async function pickGeometry() {
  return page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const r = el.getBoundingClientRect()
      return {
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.width),
        h: Math.round(r.height),
      }
    }
    return {
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      app: pick('#app'),
      gallery: pick('.gallery'),
      back: pick('.back'),
      galleryFav: pick('.gallery .fav-btn'),
      actionbar: pick('.actionbar'),
    }
  })
}

// 1. 首页
await goto('/', 'v-home')
console.log('首页景点卡片数:', await page.locator('.spot-card').count())

// 2. 搜索
await page.fill('.search input', '长城')
await page.waitForTimeout(600)
console.log('搜索“长城”结果数:', await page.locator('.spot-card').count())
await shot('v-home-search')
await page.fill('.search input', '')
await page.waitForTimeout(500)

// 3. 收藏
await page.locator('.spot-card .fav-btn').first().click()
await page.waitForTimeout(400)
const favCount = await page.evaluate(
  () => JSON.parse(localStorage.getItem('trip:favorites') || '[]').length,
)
console.log('localStorage 收藏数:', favCount)
await page.locator('.sortbar .sort.fav').click()
await page.waitForTimeout(400)
console.log('只看收藏后卡片数:', await page.locator('.spot-card').count())
await page.locator('.sortbar .sort.fav').click()
await page.waitForTimeout(300)

// 3.1 分类筛选
await page.locator('.tabs .tab', { hasText: '皇家园林' }).click()
await page.waitForTimeout(500)
console.log('皇家园林分类卡片数:', await page.locator('.spot-card').count())
await page.locator('.tabs .tab', { hasText: '全部' }).click()
await page.waitForTimeout(400)

// 4. 详情页
await goto('/spot/forbidden-city', 'v-detail')
console.log('详情页几何:', JSON.stringify(await pickGeometry()))
await shot('v-detail-full', { full: true })

// 5. 加入行程
await page.locator('.actionbar .btn-primary').click()
await page.waitForTimeout(400)
console.log(
  '加入行程后 selected:',
  await page.evaluate(() => JSON.parse(localStorage.getItem('trip:plan:selected') || '[]')),
)

// 6. 行程规划：再勾选若干景点
await goto('/plan', 'v-plan')
const rows = page.locator('.row-item')
const total = await rows.count()
let picked = 0
for (let i = 0; i < total && picked < 4; i++) {
  if ((await rows.nth(i).locator('.box svg').count()) > 0) continue
  await rows.nth(i).click()
  picked += 1
  await page.waitForTimeout(150)
}
await page.waitForTimeout(600)
console.log('生成天数:', await page.locator('.day').count())
console.log('时间轴条目:', await page.locator('.timeline li').count())
for (const t of await page.locator('.day').allInnerTexts()) {
  console.log('  ' + t.replace(/\s+/g, ' ').trim())
}
await shot('v-plan-full', { full: true })

// 7. 其余页面
await goto('/category', 'v-category')
await goto('/my-plan', 'v-myplan')
await goto('/tips', 'v-tips')

// 8. 底部 TabBar 高亮与跳转一致性
for (const [label, expectPath] of [
  ['首页', '#/'],
  ['分类', '#/category'],
  ['行程', '#/plan'],
  ['我的', '#/my-plan'],
]) {
  await page.locator('.tabbar .tab', { hasText: label }).click()
  await page.waitForTimeout(500)
  const active = await page.locator('.tabbar .tab.on').innerText()
  const hash = await page.evaluate(() => location.hash)
  const ok = active.trim() === label && hash === expectPath
  console.log(
    `TabBar「${label}」-> ${hash} | 高亮=${active.trim()} ${ok ? '✓' : '✗ 不一致'}`,
  )
}

// 9. 横向溢出检查
console.log('横向溢出检查:', JSON.stringify(await pickGeometry()))
console.log('控制台错误:', errors.length ? errors : '无')
await browser.close()
