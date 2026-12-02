import { Suspense, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import * as THREE from 'three'
import Scene from './scene/Scene'
import Resume from './ui/Resume'
import PositiveParticles from './ui/PositiveParticles'
import { REACTION_ASSETS } from './positiveManifest'
import Works from './ui/Works'
import LoadingScreen from './ui/LoadingScreen'
import { useStore } from './store'
import './hero-capabilities.css'

function Backdrop() {
  // 点击空白处收起详情
  const setActive = useStore((s) => s.setActive)
  return (
    <mesh position={[0, 0, -40]} onClick={() => setActive(null)}>
      <planeGeometry args={[600, 300]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

const COPY = {
  eyebrow: 'GAME UX / GAME DESIGN · 游戏交互设计师 / 游戏策划',
  title: '吴林骏',
  subtitle: '把复杂规则，做成能落地的体验',
  capabilities: [
    { label: '系统与玩法', items: '核心主流程系统 · 娱乐玩法' },
    { label: '运营与本地化', items: 'S+ 级运营活动 · 海外多语言' },
    { label: '效率与规范', items: 'AI 工作流提效 · 组件规范 · SOP 流程搭建' },
    { label: '项目管理', items: 'PMP 国际认证 · CSPM-2 认证' },
  ],
  projects: [
    { title: 'AOV · 10 周年 UI5.0', prefix: '全球峰值 DAU 突破 ', highlight: '2,000 万', suffix: '' },
    { title: '王者荣耀 × 抖音 · 弹幕互动', prefix: '互动打赏和主播、观众参与 ', highlight: '超几千倍增长', suffix: '（数据脱敏）' },
    { title: 'AOV × 甄嬛传 · 海外活动', prefix: '活动参与 ', highlight: '超 1,000 万人', suffix: '' },
  ],
}

const EMAIL = '15723126646@163.com'

function Hero({ cueOpacity }: { cueOpacity: MotionValue<number> }) {
  // 始终从实际滚动距离零开始，避免短屏首页一打开就模糊消失。
  const { scrollY } = useScroll()
  const fadeDistance = typeof window !== 'undefined' ? Math.max(240, window.innerHeight * 0.35) : 300
  const blur = useTransform(scrollY, [0, fadeDistance / 2], ['blur(0px)', 'blur(16px)'])
  const opacity = useTransform(scrollY, [0, fadeDistance / 2], [1, 0])
  const titleY = useTransform(scrollY, [0, fadeDistance], [0, -96])
  const bodyY = useTransform(scrollY, [0, fadeDistance], [0, -52])
  const titleSpacing = useTransform(scrollY, [0, fadeDistance], ['0.02em', '0.3em'])
  return (
    <section className="hero">
      <a className="mobile-works-shortcut" href="#works">查看作品 <span aria-hidden="true">↗</span></a>
      <motion.div className="about" style={{ filter: blur, opacity }}>
        <div className="about-intro">
          <motion.div className="about-eyebrow" style={{ y: bodyY }}>
            {COPY.eyebrow}
          </motion.div>
          <motion.h1 className="about-title" style={{ y: titleY, letterSpacing: titleSpacing }}>
            {COPY.title}
          </motion.h1>
          <motion.div className="about-subtitle" style={{ y: bodyY }}>
            {COPY.subtitle}
          </motion.div>
          <motion.div className="hero-profile" style={{ y: bodyY }}>
            <p className="hero-experience">7 年游戏交互设计经验</p>
            <section className="hero-capabilities" aria-label="专业能力">
              <h2 className="hero-section-heading">专业能力</h2>
              <dl className="hero-capabilities-list">
                {COPY.capabilities.map(({ label, items }) => (
                  <div className="hero-capability-row" key={label}>
                    <dt>{label}</dt><dd>{items}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="hero-projects" aria-label="核心项目数据">
              <h2 className="hero-section-heading">核心项目</h2>
              <ul className="hero-project-list">
                {COPY.projects.map(({ title, prefix, highlight, suffix }) => (
                  <li key={title}>
                    <span className="hero-project-name">{title}</span>
                    <span className="hero-project-result">{prefix}<strong>{highlight}</strong>{suffix}</span>
                  </li>
                ))}
              </ul>
            </section>
          </motion.div>
          <a className="hero-works-link" href="#works">查看作品集 <span aria-hidden="true">↓</span></a>
        </div>
      </motion.div>
      <motion.div className="scroll-cue" style={{ opacity: cueOpacity }} aria-hidden="true">
        <span className="scroll-cue-label">向下滚动</span>
        <span className="scroll-cue-track">
          <span className="scroll-cue-dot" />
        </span>
      </motion.div>
    </section>
  )
}

export default function App() {
  const { scrollY } = useScroll()
  // 作品区蒙层：以作品区顶部从视口底进入到视口中部的进度，驱动 3D 渐暗
  const worksRef = useRef(null)
  const { scrollYProgress: worksProgress } = useScroll({
    target: worksRef,
    offset: ['start end', 'start center'],
  })
  const fogBg = useTransform(
    worksProgress,
    [0, 1],
    ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.41)']
  )
  // 滚动渐暗：离开首屏后压暗 3D 场景，保证履历文字可读
  const scrimOpacity = useTransform(scrollY, [0, 520], [0, 0.4])
  // 首屏滚动提示随之淡出
  const cueOpacity = useTransform(scrollY, [0, 160], [1, 0])
  // 磨砂右轨：进入履历区后淡入（首屏不磨砂）
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const railOpacity = useTransform(scrollY, [vh * 0.5, vh * 1.1], [0, 1])
  // 首屏装饰画框/角标：滚动后淡出
  const heroChromeOpacity = useTransform(scrollY, [0, 280], [1, 0])

  return (
    <>
      {/* 加载遮罩：场景资源加载完成前覆盖全屏，完成后淡出 */}
      <LoadingScreen />

      {/* 固定的 3D 背景 */}
      <div className="scene-bg">
        <Canvas
          shadows={!window.matchMedia?.("(pointer: coarse)").matches && window.innerWidth > 640 ? { type: THREE.PCFShadowMap } : false}
          dpr={[1, window.innerWidth <= 640 ? 1.75 : 2]}
          camera={{ position: [0, 5, 19], fov: 39, near: 0.1, far: 500 }}
          gl={{ antialias: true, stencil: false, depth: true, toneMapping: THREE.ACESFilmicToneMapping }}
        >
          <color attach="background" args={['#000000']} />
          <Suspense fallback={null}>
            <Backdrop />
            <Scene />
          </Suspense>
        </Canvas>
      </div>

      {/* 滚动渐暗蒙层 */}
      <motion.div className="scrim" style={{ opacity: scrimOpacity }} aria-hidden="true" />

      {/* 作品区固定蒙层：仅压暗 */}
      <motion.div className="stage-fog" style={{ background: fogBg }} aria-hidden="true" />

      {/* 固定磨砂右轨（进入履历区淡入） */}
      <motion.div className="glass-rail" style={{ opacity: railOpacity }} aria-hidden="true" />

      {/* 首屏装饰：发丝内框 + 四角定位标 + 角标元数据（随滚动淡出） */}
      <motion.div className="hero-chrome" style={{ opacity: heroChromeOpacity }} aria-hidden="true">
        <div className="hero-frame" />
        <span className="hero-mark tl">+</span>
        <span className="hero-mark tr">+</span>
        <span className="hero-mark bl">+</span>
        <span className="hero-mark br">+</span>
        <div className="hero-meta hm-tl">
          <span className="hm-name">吴林骏 Wu Linjun</span>
          <span>游戏交互设计师 / 游戏策划</span>
        </div>
        <div className="hero-meta hm-tr">Portfolio — 2026</div>
        <div className="hero-meta hm-bl">Game UX · System · Gameplay</div>
      </motion.div>


      <PositiveParticles assets={REACTION_ASSETS} />

      {/* 可滚动内容 */}
      <main className="content">
        <Hero cueOpacity={cueOpacity} />
        <Resume />
        <Works innerRef={worksRef} />
      </main>

      {/* 页脚联系方式 */}
      <footer className="site-footer">
        <span className="sf-name">吴林骏 · 游戏交互设计师 / 游戏策划</span>
        <a className="sf-mail" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <span className="sf-year">2026</span>
      </footer>
    </>
  )
}
