import { motion } from 'framer-motion'
import { FOCUS_POINTS } from '../data/focusPoints'

// 履历数据（中文，按 2026.11 确认版），同一公司的阶段归于同一条经历。
interface ResumeEntry {
  period: string
  place: string
  role?: string
  points?: string[]
  stages?: { period: string; points: string[] }[]
}

const RESUME = {
  title: '履历',
  education: '2014.03 – 2017.06 · 重庆工商职业学院 · 环境艺术设计（全日制大专）· 大三担任班长 ·《地景图文工作室》成员 · 安徽宏村写生铜奖 · 毕业设计银奖',
  entries: [
    {
      period: '2019.07 – 2021.05',
      place: '中软国际',
      role: 'UX 设计师（腾讯 V 岗）',
      points: [
        '从 0-1 完成腾讯游戏大玩咖小程序 50%',
        '从 0-1 完成海外游戏调研 APP 20%',
        '从 1-N 完成腾讯游戏调研问卷系统 20%',
        '从 0-1 完成游戏数据系统 10%',
      ],
    },
    {
      period: '2021.09 – 2022.04',
      place: '光娱游戏',
      role: '高级 UE 策划',
      points: [
        '从 0-1 完成竖版《双生幻想》80%',
        '从 1-N 完成横版《双生幻想》20%',
      ],
    },
    {
      period: '2022.06 – 2023.09（1.3 年）',
      place: '拿手好戏',
      role: '游戏交互设计师（腾讯驻场合作）',
      points: [
        '2023 年 6 月内部架构 AOV 和王者合并，开始承担王者需求',
        '传说对决《AOV》80% A+ 级和 B 级活动、A级常规系统，如名片、通行证等',
        '大陆版《王者荣耀》20% A 级系统，如基础下载体验、问卷系统等',
      ],
    },
    {
      period: '2023.10 – 至今',
      place: '腾娱互动',
      role: '游戏交互设计师',
      stages: [
        {
          period: '2023.10 – 2025.03',
          points: [
            '传说对决《AOV》30% S 级核心主流程系统和娱乐玩法、S+ 活动，如排位赛、组队房间、选将流程、结算等',
            '大陆版《王者荣耀》70% S 和 A 级核心系统和基础体验、S 级娱乐玩法，如 10v10 玩法、主播 PK 玩法互动等',
          ],
        },
        {
          period: '2025.03 – 至今',
          points: [
            '编制属海外 AOV，因架构合并返回做 AOV 和海外王者',
            '传说对决《AOV》90% 核心主流程系统和娱乐玩法、S+ 活动',
            '海外版《王者荣耀 HOK》10% PC 端工具和主流程系统、娱乐玩法',
          ],
        },
      ],
    },
  ],
}

// 保留原页面的履历锚点标记。
const POINT_ORDER = FOCUS_POINTS

const EASE = [0.22, 1, 0.36, 1]
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
}
const itemV = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-point={POINT_ORDER[index === 0 ? 0 : index + 1]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          <h3 className="tl-place">{entry.place}</h3>
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
        {entry.stages?.slice().reverse().map((stage, stageIndex) => (
          <div className="tl-stage-anchor" key={stage.period}>
          {stageIndex === 1 && <span className="tl-focus-anchor" data-point={FOCUS_POINTS[1]} aria-hidden="true" />}
          <motion.div className="tl-stage" variants={itemV}>
            <div className="tl-stage-period">{stage.period}</div>
            <ul className="tl-points">
              {stage.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </motion.div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export default function Resume() {
  return (
    <section className="resume">
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {RESUME.title}
      </motion.h2>
      <motion.div
        className="resume-edu"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.08 }}
      >
        {RESUME.education}
      </motion.div>
      <div className="timeline">
        {RESUME.entries.slice().reverse().map((e, i) => (
          <Entry key={i} entry={e} index={i} />
        ))}
      </div>
    </section>
  )
}
