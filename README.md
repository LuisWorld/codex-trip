# 北京旅行攻略（codex-trip）

移动端优先的北京旅行攻略单页应用。Vue 3 + TypeScript + Vite + Pinia + Vue Router，数据全部走本地 Mock，不需要后端即可完整运行。

需求文档见 [旅行攻略网站需求.md](./旅行攻略网站需求.md)。

## 快速开始

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 类型检查 + 生产构建，产物在 dist/
```

## 功能

| 页面 | 路由 | 说明 |
| --- | --- | --- |
| 首页 | `/` | 12 个景点卡片、搜索、分类筛选、排序、只看收藏 |
| 分类浏览 | `/category` | 按地标 / 园林 / 胡同 / 公园 / 美食分组浏览 |
| 景点详情 | `/spot/:id` | 图集、票价、开放时间、简介、贴士、交通、附近推荐 |
| 行程规划 | `/plan` | 勾选景点，按地理分区与距离自动排成 1～3 天时间轴 |
| 我的行程 | `/my-plan` | 本地保存的行程、复制 / 导出文本 / 清空、收藏列表 |
| 实用贴士 | `/tips` | 出行季节、门票预约渠道、市内交通、通用建议 |

收藏与行程保存在 `localStorage`（键名前缀 `trip:`），刷新不丢失。

## 目录结构

```
src/
  mock/            # Mock 数据层：spots / categories / meta + mockApi
  types/spot.ts    # 数据模型
  utils/
    plan.ts        # 行程生成算法
    geo.ts         # 距离与交通时间估算
    placeholder.ts # 外链图片失败时的本地 SVG 兜底
  stores/          # Pinia：favorite / plan
  views/           # 六个页面
  components/      # 通用组件
```

## 数据说明

景点数据集中在 `src/mock/spots.ts`，字段见 `src/types/spot.ts`。

图片使用 `picsum.photos` 占位，加载失败时自动降级为本地生成的 SVG 占位图，因此断网也能正常浏览；接入真实图片时只需替换 `images` 字段。

后端接口尚未接入，`src/mock/index.ts` 的 `mockApi` 已按异步接口形式封装，后续替换实现即可，视图层无需改动。

## 开发脚本

```bash
npm run typecheck   # vue-tsc 类型检查
npm run check:plan  # 单独跑行程算法，看各天分配与时间轴
npm run verify      # 驱动本机 Chrome 逐页截图并校验关键交互
```

`verify` 需要本机安装 Chrome（默认路径 `C:\Program Files\Google\Chrome\Application\chrome.exe`），截图输出到 `shots/`。

## 实现要点

- **行程算法**：先按地理分区（zone）分组，组内按最近邻排序减少折返；距其他景点超过 15km 的（如慕田峪长城）自动独占一天；每天超过 5 个景点或结束时间晚于 19:00 会给出提示。
- **交通估算**：1.5km 内步行，20km 内在地铁 / 打车中择优，更远的按城际车速估算。
- **移动端适配**：375px 基准宽度，底部 TabBar 固定，适配 `safe-area-inset-bottom`。
