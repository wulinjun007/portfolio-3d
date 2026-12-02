import videoContent from '../content/works/videos.md?raw'

// 作品集数据（中文，2026.11.21 版）。4 大板块 → 点击展开作品详情。
// 纯数据驱动：增删板块 / 作品只改本文件，Works.tsx 仅负责渲染。
//
// 板块字段：
//   id        唯一标识（对应 public/works/<id>/ 与 SECTION_COVERS）
//   no        编号 '01'…'04'
//   title     板块标题
//   tagline   索引行右侧一句话
//   items[]   作品列表：{ name, meta?, tags?, link?, slug? }
//             slug 关联 src/content/works/<slug>.md 详情；没有 slug 走占位详情
//   awards[]  成果 chip（可选）
//   footer    底部技术/备注一行（可选）

export interface WorkListItem {
  name: string
  meta?: string
  tags?: string[]
  link?: string
  slug?: string
}

export interface WorkSection {
  id: string
  no: string
  title: string
  tagline: string
  items?: WorkListItem[]
  awards?: string[]
  footer?: string
}

export interface WorksLang {
  title: string
  closeLabel: string
  hint: string
  awardsLabel: string
  coverCtaLabel: string
  visitLabel: string
  detailPlaceholder: string
  phImageLabel: string
  phButtonLabel: string
  sections: WorkSection[]
}

const videoCount = (videoContent.match(/<video\b/g) ?? []).length
const externalVideoCount = (videoContent.match(/<a\s+href=/g) ?? []).length
const videoMeta = [videoCount ? `${videoCount} 段视频` : '', `${externalVideoCount} 个外链`].filter(Boolean).join(' · ')

export const WORKS: WorksLang = {
  title: 'Works',
  closeLabel: '返回',
  hint: '继续下滑',
  awardsLabel: '成果',
  coverCtaLabel: '点击封面 · 查看全案',
  visitLabel: '访问作品',
  detailPlaceholder: '作品介绍',
  phImageLabel: '图片 / 视频',
  phButtonLabel: '跳转按钮',
  sections: [
    {
      id: 'profile',
      no: '01',
      title: '个人简历',
      tagline: '关于我 · 经历 · 核心能力',
      items: [{ name: '个人简历 & 核心能力', meta: '5 页', slug: 'profile' }],
      awards: ['7 年游戏交互 · 王者荣耀 / AOV / HOK'],
      footer: '职业概况 · 学习及工作经历 · 我的简历 · 核心能力 · 游戏经历',
    },
    {
      id: 'ui50',
      no: '02',
      title: 'AOV UI5.0 升级',
      tagline: '传说对决 · 10 年老游戏整体重构',
      items: [{ name: 'UI5.0 全案：年轻化体验升级', meta: '18 页', slug: 'ui50' }],
      awards: ['10 周年版本上线 · DAU 突破 2000 万'],
      footer: '核心主流流程 · 组队房间 · 玩法选择 · 排位大厅 · 选将流程 · 资源兜底 · 组件库 · 45 群复盘',
    },
    {
      id: 'zhenhuan',
      no: '03',
      title: '合成祈福灯',
      tagline: '传说对决 AOV × 甄嬛传 · S+ 级海外活动',
      items: [{ name: '甄嬛传 IP × 合成大西瓜活动全案', meta: '24 页', slug: 'zhenhuan' }],
      awards: ['超千万人参与 · 拉动整体游戏留存'],
      footer: 'IP 联动 · 新手教学 · 多语言 RTL · 验收闭环 · 海外活动合集',
    },
    {
      id: 'danmu',
      no: '04',
      title: '弹幕互动娱乐玩法',
      tagline: '王者荣耀 × 抖音 · 全网首发',
      items: [{ name: '弹幕互动全案：玩法商业化付费', meta: '14 页', slug: 'danmu' }],
      awards: ['互动打赏与主播 / 观众参与 · 超几千倍增长'],
      footer: '跨平台 · 多角色状态同步 · 直播互动 · 商业化付费 · 娱乐玩法合集',
    },
    {
      id: 'skills',
      no: '05',
      title: '软能力 & AI 工作流',
      tagline: '跨专业能力 · AI 提效 · 规范体系',
      items: [{ name: '跨专业软能力全景', meta: '7 页', slug: 'skills' }],
      footer: 'AI 工作流 · 交互规范 · SOP 搭建 · PMP/CSPM-2 · 组件库设计系统 · 文章沉淀 · 网页落地 · 本地化',
    },
    {
      id: 'method',
      no: '06',
      title: '常用方法论',
      tagline: '行为与体验模型 · 设计参照框架',
      items: [{ name: '行为与体验模型图鉴', meta: '9 个模型', slug: 'method' }],
      awards: ['从触发到酬赏 · 从心流到峰终'],
      footer: '心流曲线 · 上瘾模型 · 福格行为模型 · 峰终定律 · 认知负荷 · 可变比率 · 旅程地图 · 八角行为模型 · 持续动机 SDT',
    },
    {
      id: 'detailed',
      no: '07',
      title: '详细作品集',
      tagline: '完整版本 · 逐页查看',
      items: [{ name: '详细作品集 · 完整版', meta: '100 页', slug: 'detailed' }],
      footer: '按原文件顺序浏览 · 点击图片可放大查看细节',
    },
    {
      id: 'videos',
      no: '08',
      title: '视频作品',
      tagline: '项目演示 · 交互过程',
      items: [{ name: '视频作品集', meta: videoMeta, slug: 'videos' }],
      footer: '活动、系统与核心流程演示',
    },
  ],
}

// 板块配图（横向画廊每张卡片左侧的整高封面）。放到 public/works/<id>/ 下。
export const SECTION_COVERS: Record<string, string> = {
  profile: `${import.meta.env.BASE_URL}works/profile/profile-01.webp`,
  ui50: `${import.meta.env.BASE_URL}works/ui50/ui50-01.webp`,
  zhenhuan: `${import.meta.env.BASE_URL}works/zhenhuan/zhenhuan-01.webp`,
  danmu: `${import.meta.env.BASE_URL}works/danmu/danmu-01.webp`,
  skills: `${import.meta.env.BASE_URL}works/skills/skills-01.webp`,
  method: `${import.meta.env.BASE_URL}works/method/flow-curve.webp`,
  detailed: `${import.meta.env.BASE_URL}works/detailed/page-001.avif`,
  videos: `${import.meta.env.BASE_URL}works/videos/cover.svg`,
}

// 高清原图随站点发布；未收录的页面使用本地 WebP，避免依赖旧站。
const LOCAL_ULTRA = new Set(["danmu/danmu-01", "danmu/danmu-02", "danmu/danmu-03", "danmu/danmu-04", "danmu/danmu-05", "danmu/danmu-06", "danmu/danmu-07", "danmu/danmu-08", "danmu/danmu-09", "danmu/danmu-10", "danmu/danmu-11", "danmu/danmu-12", "danmu/danmu-13", "danmu/danmu-14", "profile/profile-01", "profile/profile-02", "profile/profile-03", "profile/profile-04", "skills/skills-01", "skills/skills-02", "skills/skills-03", "skills/skills-04", "skills/skills-05", "skills/skills-06", "skills/skills-07", "ui50/ui50-01", "ui50/ui50-02", "ui50/ui50-03", "ui50/ui50-04", "ui50/ui50-05", "ui50/ui50-06", "ui50/ui50-07", "ui50/ui50-08", "ui50/ui50-09", "ui50/ui50-10", "ui50/ui50-11", "ui50/ui50-12", "ui50/ui50-13", "ui50/ui50-14", "ui50/ui50-15", "ui50/ui50-16", "ui50/ui50-17", "ui50/ui50-18", "zhenhuan/zhenhuan-01", "zhenhuan/zhenhuan-02", "zhenhuan/zhenhuan-03", "zhenhuan/zhenhuan-04", "zhenhuan/zhenhuan-05", "zhenhuan/zhenhuan-06", "zhenhuan/zhenhuan-07", "zhenhuan/zhenhuan-08", "zhenhuan/zhenhuan-09", "zhenhuan/zhenhuan-10", "zhenhuan/zhenhuan-11", "zhenhuan/zhenhuan-12", "zhenhuan/zhenhuan-13", "zhenhuan/zhenhuan-14", "zhenhuan/zhenhuan-15", "zhenhuan/zhenhuan-16", "zhenhuan/zhenhuan-17", "zhenhuan/zhenhuan-18", "zhenhuan/zhenhuan-19", "zhenhuan/zhenhuan-20", "zhenhuan/zhenhuan-21", "zhenhuan/zhenhuan-22", "zhenhuan/zhenhuan-23", "zhenhuan/zhenhuan-24"])

export function ultraSrc(hd: string): string {
  const m = hd.match(/\/works\/([^/]+)\/([^/]+)\.webp$/)
  if (!m || !LOCAL_ULTRA.has(`${m[1]}/${m[2]}`)) return hd
  return `${import.meta.env.BASE_URL}works-origin/${m[1]}/ultra/${m[2]}.avif`
}

// 统计一个板块的作品数，用于索引行 hover 显示
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  return 0
}
