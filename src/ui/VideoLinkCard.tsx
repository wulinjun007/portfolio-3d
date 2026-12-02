import { useState, type ReactNode } from 'react'

const base = `${import.meta.env.BASE_URL}works/videos/`
const groupPosters: Record<string, string> = {
  '灵宝挖宝活动': 'lingbao',
  '合成大西瓜': 'lingbao-02',
  '赛季传说卡牌': 'season',
  '传说之路和赛季印记': 'legend',
  '回流流程': 'returning',
  '次元英雄上线': 'yuanliu-02',
  '元流之子上线': 'yuanliu-01',
}

type Platform = 'youtube' | 'bilibili' | 'douyin' | 'tiktok' | 'facebook' | 'instagram' | 'forum' | 'link'
function details(href: string) {
  let u: URL
  try { u = new URL(href) } catch { return null }
  const h = u.hostname.toLowerCase()
  const path = u.pathname.toLowerCase()
  const platform: Platform = h === 'youtube.com' || h.endsWith('.youtube.com') || h === 'youtu.be' ? 'youtube'
    : h === 'bilibili.com' || h.endsWith('.bilibili.com') ? 'bilibili'
    : h === 'douyin.com' || h.endsWith('.douyin.com') ? 'douyin'
    : h === 'tiktok.com' || h.endsWith('.tiktok.com') ? 'tiktok'
    : h === 'facebook.com' || h.endsWith('.facebook.com') ? 'facebook'
    : h === 'instagram.com' || h.endsWith('.instagram.com') ? 'instagram'
    : h === 'gamer.com.tw' || h.endsWith('.gamer.com.tw') ? 'forum' : 'link'
  const names: Record<Platform, string> = { youtube: 'YouTube', bilibili: 'B 站', douyin: '抖音', tiktok: 'TikTok', facebook: 'Facebook', instagram: 'Instagram', forum: '巴哈姆特', link: '外部网站' }
  const kind = platform === 'tiktok' && path.startsWith('/discover/') ? '发现页'
    : platform === 'youtube' && path === '/playlist' ? '播放列表'
    : platform === 'youtube' && path.startsWith('/live/') ? '直播'
    : platform === 'forum' ? '论坛帖子'
    : platform === 'facebook' && path.includes('/groups/') ? '社团帖子'
    : (platform === 'facebook' && path.includes('/posts/')) || (platform === 'instagram' && path.startsWith('/p/')) ? '帖子'
    : '视频'
  const access = platform === 'bilibili' || platform === 'douyin' ? '中国大陆通常无需 VPN'
    : platform === 'forum' || platform === 'link' ? '网络情况未验证'
    : '中国大陆通常需 VPN，受地区和账号限制'
  const permission = kind === '社团帖子' ? '可能需要登录或加入社团'
    : kind === '帖子' ? '可能需要登录' : ''
  const ytId = platform === 'youtube' && (kind === '视频' || kind === '直播') ? (u.searchParams.get('v') ?? (h === 'youtu.be' ? u.pathname.slice(1) : u.pathname.match(/^\/live\/([\w-]{11})/)?.[1] ?? '')) : ''
  return { platform, source: names[platform], kind, access, permission, ytId }
}

// 记录每个链接所属项目；素材截图只作为该项目的参考画面，视频原封面优先。
export function videoLinkGroups(body: string): Map<string, string> {
  const result = new Map<string, string>()
  let group = ''
  for (const line of body.split('\n')) {
    const heading = /^##\s+(.+?)\s*$/.exec(line)
    if (heading) group = heading[1]
    for (const m of line.matchAll(/<a\s+href="([^"]+)"/g)) result.set(m[1].replace(/&amp;/g, '&'), group)
  }
  return result
}

export default function VideoLinkCard({ href, group, children }: { href: string; group?: string; children: ReactNode }) {
  const info = details(href)
  const [failed, setFailed] = useState(false)
  if (!info) return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
  const poster = group ? groupPosters[group] : undefined
  const yt = info.ytId && /^[\w-]{11}$/.test(info.ytId) ? `${base}thumbnails/${info.ytId}.jpg` : ''
  const visual = !failed && yt ? yt : poster ? `${base}poster-cards/${poster}.png` : `${base}platform-cards/${info.platform}.svg`
  const visualLabel = !failed && yt ? 'YouTube 缩略图' : poster ? '项目参考画面' : '平台示意图'
  return (
    <a className="video-link-card" href={href} target="_blank" rel="noopener noreferrer">
      <span className="video-link-visual">
        <img src={visual} alt="" loading="lazy" onError={() => setFailed(true)} />
        <span className="video-link-visual-label">{visualLabel}</span>
        <span className="video-link-open" aria-hidden="true">↗</span>
      </span>
      <span className="video-link-copy">
        <span className="video-link-source">{info.source}<span aria-hidden="true"> · </span>{info.kind}</span>
        <span className="video-link-title">{children}</span>
        <span className="video-link-access">{info.access}{info.permission && ` · ${info.permission}`}</span>
        <span className="video-link-action">前往原平台 <span aria-hidden="true">↗</span></span>
      </span>
    </a>
  )
}
