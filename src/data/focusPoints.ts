// 时间轴聚焦锚点：glb 内 `focus-*` 空对象的名字，按顺序对应履历 entries（Resume.tsx）。
// 这是「履历条数 / 相机停靠点」的唯一真源——Scene.tsx 与 Resume.tsx 都从这里取，
// 增删履历时只改这里 + Resume.tsx 的 entries，其余（节点数 M、帧区间）由 Scene.tsx 自动推导。
//
// ⚠️ 当前 glb（占位用的原版模型）在时间轴里烘了 5 个锚点：focus-1…focus-5。
// 履历必须保持 5 条（学历放在标题下的小字里，不占节点）。
// 换成你自己的模型后，如果锚点数量变了，同步改这里 + Resume.tsx 的 entries。
export const FOCUS_POINTS = ['focus-1', 'focus-2', 'focus-3', 'focus-4', 'focus-5'] as const

// 每个时间轴节点在相机动画里占的帧数（节点 k 落在第 k·FRAMES_PER_NODE 帧）。
export const FRAMES_PER_NODE = 50
