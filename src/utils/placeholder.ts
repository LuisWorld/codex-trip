import type { SpotCategory } from '@/types/spot'

const PALETTE: Record<SpotCategory, [string, string]> = {
  landmark: ['#8c3b34', '#d8a15a'],
  royal: ['#7d2f2c', '#c98f4b'],
  history: ['#5a4a3a', '#b79a72'],
  hutong: ['#3f4b3a', '#9aa87a'],
  park: ['#3d5a45', '#8fb996'],
  food: ['#7a3b2e', '#d09a62'],
}

export const categoryLabel: Record<SpotCategory, string> = {
  landmark: '必去地标',
  royal: '皇家园林',
  history: '历史文化',
  hutong: '长城胡同',
  park: '公园休闲',
  food: '美食街区',
}

/** 生成一张带景点名的本地占位图，避免外链图片加载失败时出现空白 */
export function placeholderImage(
  name: string,
  category: SpotCategory,
  compact = false,
): string {
  const [from, to] = PALETTE[category] ?? PALETTE.landmark
  const caption = compact
    ? ''
    : `<text x="400" y="440" text-anchor="middle" font-family="PingFang SC,Microsoft YaHei,sans-serif" font-size="52" font-weight="600" fill="rgba(255,255,255,0.95)">${escapeXml(name)}</text>
<text x="400" y="492" text-anchor="middle" font-family="PingFang SC,Microsoft YaHei,sans-serif" font-size="26" fill="rgba(255,255,255,0.8)">${escapeXml(categoryLabel[category] ?? '')}</text>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0%" stop-color="${from}"/>
<stop offset="100%" stop-color="${to}"/>
</linearGradient>
</defs>
<rect width="800" height="600" fill="url(#g)"/>
<g fill="rgba(255,255,255,0.16)">
<rect x="60" y="330" width="120" height="210"/>
<rect x="210" y="260" width="120" height="280"/>
<rect x="360" y="200" width="120" height="340"/>
<rect x="510" y="300" width="120" height="240"/>
</g>
${caption}
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
