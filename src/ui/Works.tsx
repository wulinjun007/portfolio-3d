import { useEffect, useMemo, useRef, useState, type Ref } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { WORKS, SECTION_COVERS, ultraSrc, type WorkListItem, type WorkSection, type WorksLang } from '../data/works'
import { getWorkDoc } from '../data/workDocs'
import LazyPortfolioVideo from './LazyPortfolioVideo'
import VideoLinkCard, { videoLinkGroups } from './VideoLinkCard'

const EASE = [0.22, 1, 0.36, 1]

// 预取：长篇详细版仅预取封面，其余页面在接近视口时加载。
const prefetched = new Set<string>()
function prefetchImages(slug?: string) {
  if (!slug || prefetched.has(slug)) return
  prefetched.add(slug)
  const doc = getWorkDoc(slug)
  if (!doc) return
  const urls: string[] = []
  if (doc.banner) urls.push(doc.banner)
  const re = /!\[[^\]]*\]\(([^)\s]+)\)/g
  let m: RegExpExecArray | null
  const limit = slug === 'detailed' ? 1 : 8
  while ((m = re.exec(doc.body)) && urls.length < limit) urls.push(m[1])
  urls.forEach((u) => {
    const i = new Image()
    i.src = u
  })
}

// 极简清单的一行：作品名靠左、数据(播放量/标签)靠右、发丝线分隔；整行可点开全屏详情
function WorkLine({ item, onOpen }: { item: WorkListItem; onOpen: (item: WorkListItem) => void }) {
  const hasMeta = item.meta || (item.tags && item.tags.length)
  return (
    <li className="wk-line">
      <button
        className="wk-line-btn"
        onClick={() => {
          prefetchImages(item.slug)
          onOpen(item)
        }}
      >
        <span className="wk-line-name">{item.name}</span>
        {hasMeta && (
          <span className="wk-line-meta">
            {item.meta && <span className="wk-line-num">{item.meta}</span>}
            {item.tags &&
              item.tags.map((t, i) => (
                <span key={i} className="wk-line-tag">
                  {t}
                </span>
              ))}
          </span>
        )}
      </button>
    </li>
  )
}

// 一张全高板块卡：大封面主视觉（点击直接打开该板块详情），下方编号 + 标题 + 清单
function SectionCard({
  section,
  data,
  onOpen,
}: {
  section: WorkSection
  data: WorksLang
  onOpen: (item: WorkListItem) => void
}) {
  const [coverError, setCoverError] = useState(false)
  const cover = SECTION_COVERS[section.id]
  const firstItem = section.items?.[0]
  const coverClickable = !!cover && !coverError && !!firstItem
  // 浅色封面（白底图）留白处用白底融合，其余用黑底
  const LIGHT_COVER_SECTIONS = new Set(['profile', 'method', 'detailed'])
  const coverMod = section.id === 'videos' ? ' is-video' : LIGHT_COVER_SECTIONS.has(section.id) ? ' is-light' : ''
  return (
    <div className="wk-card">
      <div className="wk-card-head">
        <span className="wk-card-no">{section.no}</span>
        <h3 className="wk-card-title">{section.title}</h3>
        <span className="wk-card-tagline">{section.tagline}</span>
      </div>
      {coverClickable ? (
        <button
          type="button"
          className={`wk-card-cover${coverMod}`}
          onClick={() => {
            prefetchImages(firstItem.slug)
            onOpen(firstItem)
          }}
          onMouseEnter={() => prefetchImages(firstItem.slug)}
          onFocus={() => prefetchImages(firstItem.slug)}
          aria-label={`${data.coverCtaLabel}：${section.title}`}
        >
          <img src={cover} alt={section.title} loading="lazy" onError={() => setCoverError(true)} />
          <span className="wk-card-cover-cta">
            {data.coverCtaLabel} <span aria-hidden="true">↗</span>
          </span>
        </button>
      ) : (
        <div className={`wk-card-cover is-ph${coverMod}`} aria-hidden="true">
          {cover && !coverError ? (
            <img src={cover} alt="" onError={() => setCoverError(true)} />
          ) : (
            <span className="wk-card-cover-no">{section.no}</span>
          )}
        </div>
      )}
      <SectionWorks section={section} data={data} onOpen={onOpen} />
    </div>
  )
}

// 板块内的作品清单（items 扁平 / groups 分组 / awards · footer 底部小字）
function SectionWorks({
  section,
  data,
  onOpen,
}: {
  section: WorkSection
  data: WorksLang
  onOpen: (item: WorkListItem) => void
}) {
  return (
    <div className="wk-card-body">
      {section.items && (
        <ul className="wk-list">
          {section.items.map((it, i) => (
            <WorkLine key={i} item={it} onOpen={onOpen} />
          ))}
          {section.id === 'ui50' && (
            <li className="wk-line wk-video-shortcut">
              <a href="https://www.youtube.com/watch?v=bzUY755EsjU" target="_blank" rel="noopener noreferrer" className="wk-video-shortcut-link">
                <span className="wk-video-shortcut-title">观看十周年直播 <span aria-hidden="true">↗</span></span>
                <span className="wk-video-shortcut-meta">YouTube · 中国大陆通常需 VPN</span>
              </a>
            </li>
          )}
          {section.id === 'ui50' && (
            <li className="wk-line wk-video-shortcut">
              <a href="https://www.tiktok.com/discover/%E5%82%B3%E8%AA%AA%E5%B0%8D%E6%B1%BA%E5%8D%81%E9%80%B1%E5%B9%B4%E5%9B%9E%E6%AD%B8" target="_blank" rel="noopener noreferrer" className="wk-video-shortcut-link">
                <span className="wk-video-shortcut-title">浏览十周年回归 <span aria-hidden="true">↗</span></span>
                <span className="wk-video-shortcut-meta">TikTok 发现页 · 中国大陆通常需 VPN</span>
              </a>
            </li>
          )}
          {section.id === 'zhenhuan' && (
            <li className="wk-line wk-video-shortcut">
              <a href="https://www.youtube.com/watch?v=yzbpyuNuAv4" target="_blank" rel="noopener noreferrer" className="wk-video-shortcut-link">
                <span className="wk-video-shortcut-title">观看活动视频 <span aria-hidden="true">↗</span></span>
                <span className="wk-video-shortcut-meta">YouTube · 中国大陆通常需 VPN</span>
              </a>
            </li>
          )}
          {section.id === 'danmu' && (
            <li className="wk-line wk-video-shortcut">
              <a href="https://www.youtube.com/watch?v=Ipkp4N1BIFs" target="_blank" rel="noopener noreferrer" className="wk-video-shortcut-link">
                <span className="wk-video-shortcut-title">观看玩法视频 <span aria-hidden="true">↗</span></span>
                <span className="wk-video-shortcut-meta">YouTube · 中国大陆通常需 VPN</span>
              </a>
            </li>
          )}
        </ul>
      )}

      {(section.awards || section.footer) && (
        <div className="wk-foot">
          {section.awards && (
            <p className="wk-foot-line">
              <span className="wk-foot-label">{data.awardsLabel}</span>
              <span className="wk-foot-val accent">{section.awards.join('  ·  ')}</span>
            </p>
          )}
          {section.footer && <p className="wk-foot-line">{section.footer}</p>}
        </div>
      )}
    </div>
  )
}

// 查看原图：适屏预览，切换到原始像素后可拖动或触摸滚动。
function Lightbox({
  srcs, ultras, index, onClose, onNav,
}: {
  srcs: string[]
  ultras: string[]
  index: number
  onClose: () => void
  onNav: (i: number) => void
}) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [zoomed, setZoomed] = useState(false)
  const [retry, setRetry] = useState(0)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const viewportRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const highRes = ultras[index]
  const imageUrl = retry ? `${highRes}${highRes.includes('?') ? '&' : '?'}retry=${retry}` : highRes

  useEffect(() => {
    let active = true
    setStatus('loading')
    setZoomed(false)
    setDimensions({ width: 0, height: 0 })
    const img = new Image()
    img.onload = () => {
      if (active) {
        setDimensions({ width: img.naturalWidth, height: img.naturalHeight })
        setStatus('ready')
      }
    }
    img.onerror = () => { if (active) setStatus('error') }
    img.src = imageUrl
    return () => { active = false; img.onload = null; img.onerror = null }
  }, [imageUrl])

  useEffect(() => {
    if (!zoomed || !viewportRef.current) return
    const view = viewportRef.current
    const frame = requestAnimationFrame(() => {
      view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2
      view.scrollTop = (view.scrollHeight - view.clientHeight) / 2
    })
    return () => cancelAnimationFrame(frame)
  }, [zoomed])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation()
        onClose()
      } else if (e.key === 'ArrowLeft') {
        e.stopImmediatePropagation()
        onNav((index - 1 + srcs.length) % srcs.length)
      } else if (e.key === 'ArrowRight') {
        e.stopImmediatePropagation()
        onNav((index + 1) % srcs.length)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [index, srcs.length, onClose, onNav])

  return (
    <motion.div className="wk-lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      exit={{ opacity: 0 }} transition={{ duration: 0.22 }} onClick={onClose}>
      <div
        ref={viewportRef}
        className={'wk-lb-viewport' + (zoomed ? ' is-zoomed' : '')}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => {
          if (!zoomed || e.pointerType !== 'mouse' || e.button !== 0) return
          const view = e.currentTarget
          drag.current = { x: e.clientX, y: e.clientY, left: view.scrollLeft, top: view.scrollTop }
          view.setPointerCapture(e.pointerId)
          e.preventDefault()
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          e.currentTarget.scrollLeft = drag.current.left - (e.clientX - drag.current.x)
          e.currentTarget.scrollTop = drag.current.top - (e.clientY - drag.current.y)
        }}
        onPointerUp={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
      >
        <div className="wk-lb-stage">
          <img
            src={status === 'ready' ? imageUrl : srcs[index]}
            alt={`作品图片 ${index + 1}`}
            draggable={false}
            style={zoomed && dimensions.width ? { width: dimensions.width, height: dimensions.height } : undefined}
          />
        </div>
      </div>
      {status === 'loading' && <span className="wk-lb-loading" role="status">高清图加载中…</span>}
      {status === 'error' && (
        <div className="wk-lb-error" role="status" onClick={(e) => e.stopPropagation()}>
          高清图加载失败，当前显示预览图
          <button type="button" onClick={() => setRetry((n) => n + 1)}>重试</button>
        </div>
      )}
      <button type="button" className="wk-lb-zoom" onClick={(e) => { e.stopPropagation(); setZoomed((v) => !v) }}
        disabled={status !== 'ready'} aria-label={zoomed ? '适合屏幕' : '原始大小'}>
        {zoomed ? '适屏' : '1:1'}
      </button>
      {srcs.length > 1 && <>
        <button type="button" className="wk-lb-prev" aria-label="上一张"
          onClick={(e) => { e.stopPropagation(); onNav((index - 1 + srcs.length) % srcs.length) }}>‹</button>
        <button type="button" className="wk-lb-next" aria-label="下一张"
          onClick={(e) => { e.stopPropagation(); onNav((index + 1) % srcs.length) }}>›</button>
        <span className="wk-lb-count">{index + 1} / {srcs.length}</span>
      </>}
      <button type="button" className="wk-lb-close" aria-label="关闭" onClick={onClose}>✕</button>
    </motion.div>
  )
}

// 以详情滚动容器为观察范围，仅在接近可视区域时请求高清图。
function DetailImage({ src, alt, onClick, bounded = false }: {
  src: string; alt?: string; onClick?: () => void; bounded?: boolean
}) {
  const frameRef = useRef<HTMLSpanElement>(null)
  const [nearViewport, setNearViewport] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [fallback, setFallback] = useState(false)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const highRes = ultraSrc(src)

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    if (!('IntersectionObserver' in window)) {
      setNearViewport(true)
      return
    }
    const root = frame.closest('.wk-detail')
    const observer = new IntersectionObserver((entries) => {
      const isNear = entries.some((entry) => entry.isIntersecting)
      if (isNear) {
        setNearViewport(true)
        if (!bounded) observer.disconnect()
      } else if (bounded) {
        setNearViewport(false)
        setLoaded(false)
      }
    }, { root, rootMargin: bounded ? '1000px 0px' : '350px 0px' })
    observer.observe(frame)
    return () => observer.disconnect()
  }, [bounded])

  return (
    <span ref={frameRef} className={'wk-img-frame' + (loaded ? ' is-loaded' : '')}>
      {nearViewport && !loaded && !failed && <span className="wk-img-spinner" aria-hidden="true" />}
      {nearViewport && !failed && (
        <img src={retry ? `${fallback ? src : highRes}${(fallback ? src : highRes).includes('?') ? '&' : '?'}retry=${retry}` : (fallback ? src : highRes)} alt={alt} decoding="async"
          className={loaded ? 'is-loaded' : ''} onLoad={() => setLoaded(true)}
          onError={() => {
            if (!fallback && highRes !== src) setFallback(true)
            else setFailed(true)
          }} onClick={onClick} />
      )}
      {failed && <span className="wk-img-error">图片加载失败 <button type="button" onClick={() => { setFailed(false); setRetry((n) => n + 1) }}>重试</button></span>}
    </span>
  )
}

// 全屏沉浸详情：渲染该作品的 md（banner + 标题 + markdown 正文 + 外链）；
// 无 md 时回退到占位 banner + meta/标签简介；点击任意图片可全屏查看大图
function WorkDetail({
  item,
  data,
  onClose,
}: {
  item: WorkListItem
  data: WorksLang
  onClose: () => void
}) {
  const [bannerError, setBannerError] = useState(false)
  const [bannerLoaded, setBannerLoaded] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const doc = getWorkDoc(item.slug)
  const detailed = item.slug === 'detailed'
  const title = (doc && doc.title) || item.name
  const videoGroups = useMemo(() => item.slug === 'videos' && doc ? videoLinkGroups(doc.body) : new Map<string, string>(), [item.slug, doc])
  const banner = doc && doc.banner
  // 有 md 详情时展示完整信息；无 md 时详情页只保留标题 + 统一占位文案
  const link = doc ? doc.link || item.link : null
  const tags = doc ? doc.tags || item.tags : null
  // 副标题不含年份；标签单独做 badge 展示
  const sub = doc ? [item.meta, doc.role].filter(Boolean).join('  ·  ') : ''
  // 该详情的全部大图（banner + 正文按出现顺序），供 lightbox 前后切换
  const imgSrcs = useMemo(() => {
    const srcs: string[] = []
    if (doc && doc.banner) srcs.push(doc.banner)
    if (doc && doc.body) {
      const re = /!\[[^\]]*\]\(([^)\s]+)\)/g
      let m: RegExpExecArray | null
      while ((m = re.exec(doc.body))) {
        if (!srcs.includes(m[1])) srcs.push(m[1])
      }
    }
    return srcs
  }, [doc])
  // 与 imgSrcs 一一对应的 ultra 原图（CDN）
  const imgUltras = useMemo(() => imgSrcs.map((src) => ultraSrc(src)), [imgSrcs])

  const openLightbox = (src: string) => {
    const i = imgSrcs.indexOf(src)
    if (i >= 0) setLightbox(i)
  }

  return (
    <>
      <motion.div
        className="wk-detail-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
      />
      <motion.div
        className={`wk-detail${item.slug === 'videos' ? ' is-video' : ''}`}
        initial={{ opacity: 0, scale: 0.985, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.99, y: 6 }}
        transition={{ duration: 0.42, ease: EASE }}
      >
        <button className="wk-detail-close" onClick={onClose} aria-label={data.closeLabel}>
          ✕
        </button>

        {item.slug === 'videos' ? (
          <div className="wk-detail-banner is-video-art">
            <img src={`${import.meta.env.BASE_URL}works/videos/detail-banner.png`} alt="黑白插画：人物面向游戏世界" className="is-loaded" />
          </div>
        ) : !detailed && (banner && !bannerError ? (
          <div className="wk-detail-banner">
            <span
              className={'wk-img-spinner' + (bannerLoaded ? ' is-done' : '')}
              aria-hidden="true"
            />
            <img
              src={banner}
              alt={title}
              className={bannerLoaded ? 'is-loaded' : ''}
              onLoad={() => setBannerLoaded(true)}
              onError={() => setBannerLoaded(true)}
              onClick={() => openLightbox(banner!)}
            />
          </div>
        ) : (
          <div className="wk-detail-banner is-ph" aria-hidden="true">
            {item.slug !== 'videos' && <span className="wk-detail-ph-text">{title}</span>}
          </div>
        ))}

        <article className="wk-detail-article">
          <header className="wk-detail-head">
            <h3 className="wk-detail-title">{title}</h3>
            {sub && <div className="wk-detail-sub">{sub}</div>}
            {tags && tags.length > 0 && (
              <div className="wk-detail-tags">
                {tags.map((t, i) => (
                  <span key={i} className="wk-badge">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </header>

          {detailed && doc && doc.body ? (
            <div className="wk-md">
              {imgSrcs.map((src, index) => (
                <DetailImage key={src} src={src} alt={`详细作品集第 ${index + 1} 页`} bounded onClick={() => openLightbox(src)} />
              ))}
            </div>
          ) : doc && doc.body ? (
            <div className="wk-md">
              <ReactMarkdown
                key={doc.slug ?? 'ph'}
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  video: ({ node: _node, ...props }) => <LazyPortfolioVideo {...props} />,
                  a: ({ node: _node, href, children, ...props }) => item.slug === 'videos' && href ? (
                    <VideoLinkCard href={href} group={videoGroups.get(href)}>{children}</VideoLinkCard>
                  ) : <a href={href} {...props}>{children}</a>,
                  // 图片临近详情视口时加载，点击可全屏查看。
                  img: (props) => item.slug === 'videos' && props.src?.includes('/works/videos/poster-cards/pending-') ? (
                    <img className="video-pending-image" src={props.src} alt={props.alt || ''} loading="lazy" />
                  ) : item.slug === 'videos' && props.src?.includes('/works/videos/results-evidence.png') ? (
                    <span className="video-evidence-image">
                      <DetailImage src={props.src} alt={props.alt} onClick={() => openLightbox(props.src || '')} />
                    </span>
                  ) : (
                    <DetailImage
                      src={props.src || ''}
                      alt={props.alt}
                      onClick={() => openLightbox(props.src || '')}
                    />
                  ),
                }}
              >
                {doc.body}
              </ReactMarkdown>
            </div>
          ) : (
            // 无 md：演示详情页支持的组件 —— 介绍文本 + 图片/视频占位 + 跳转按钮
            <>
              <p className="wk-detail-desc">{data.detailPlaceholder}</p>
              <div className="wk-detail-ph-img" aria-hidden="true">
                <span className="wk-detail-ph-img-label">{data.phImageLabel}</span>
              </div>
              <span className="wk-detail-link is-ph" role="button" aria-disabled="true">
                {data.phButtonLabel} <span aria-hidden="true">↗</span>
              </span>
            </>
          )}

          {link && (
            <a
              className="wk-detail-link"
              href={link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {data.visitLabel} <span aria-hidden="true">↗</span>
            </a>
          )}
        </article>
      </motion.div>

      <AnimatePresence>
        {lightbox !== null && imgSrcs.length > 0 && (
          <Lightbox
            key={lightbox}
            srcs={imgSrcs}
            ultras={imgUltras}
            index={Math.min(lightbox, imgSrcs.length - 1)}
            onClose={() => setLightbox(null)}
            onNav={setLightbox}
          />
        )}
      </AnimatePresence>
    </>
  )
}

export default function Works({ innerRef }: { innerRef: Ref<HTMLElement> }) {
  const data = WORKS
  const sections = data.sections
  const count = sections.length

  const [active, setActive] = useState<WorkListItem | null>(null) // 当前打开详情的作品 item

  // 竖滚 pin 转横移：测量整排卡片的实际可横移距离（px），竖滚进度 → 横移
  const galleryRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const scrollYProgress = useMotionValue(0)

  // track 实际宽度 - 视口宽 = 需要横移的距离；随尺寸/语言变化重测
  const [scrollRange, setScrollRange] = useState(0)
  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const measure = () => setScrollRange(Math.max(0, el.scrollWidth - (el.parentElement?.clientWidth || window.innerWidth)))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [count])

  // 首次测量前画廊只有一屏高；页面若立即滚入作品区，进度必须在高度更新后重算。
  useEffect(() => {
    const gallery = galleryRef.current
    if (!gallery) return
    const update = () => {
      const start = gallery.getBoundingClientRect().top + window.scrollY
      const length = Math.max(0, gallery.offsetHeight - window.innerHeight)
      scrollYProgress.set(length > 0 ? Math.max(0, Math.min(1, (window.scrollY - start) / length)) : 0)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const ro = new ResizeObserver(update)
    ro.observe(gallery)
    const resume = document.querySelector('.resume')
    if (resume) ro.observe(resume)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      ro.disconnect()
    }
  }, [scrollRange, scrollYProgress])

  // px 数值插值（比 vw 字符串更顺）；竖滚行程与横移 1:1
  const x = useTransform(scrollYProgress, [0, 1], [0, -scrollRange])
  // 详情打开时锁滚动 + ESC 关闭
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null)
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [active])

  return (
    <section className="works" id="works" ref={innerRef}>
      <div className="wk-gallery-intro">
        <h2 className="wk-gallery-title">{data.title}</h2>
        <p className="wk-hint">继续下滑查看更多作品 <span aria-hidden="true">↓</span></p>
        {sections[0]?.items?.[0] && (
          <button
            type="button"
            className="wk-first-cta"
            onClick={() => {
              const item = sections[0].items![0]
              prefetchImages(item.slug)
              setActive(item)
            }}
          >
            查看第一个作品 <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>
      <div
        className="wk-gallery"
        ref={galleryRef}
        style={{ height: `calc(100vh + ${scrollRange}px)` }}
      >
        <div className="wk-gallery-sticky">
          <div className="wk-track-window">
            <motion.div className="wk-track" ref={trackRef} style={{ x }}>
              {sections.map((s) => (
                <SectionCard key={s.id} section={s} data={data} onOpen={setActive} />
              ))}
            </motion.div>
          </div>

          <div className="wk-progress" aria-hidden="true">
            <motion.div className="wk-progress-fill" style={{ scaleX: scrollYProgress }} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <WorkDetail
            key={active.slug || active.name}
            item={active}
            data={data}
            onClose={() => setActive(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
