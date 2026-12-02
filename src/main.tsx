import { createRoot } from 'react-dom/client'
import App from './App'
import LoadingRunners from './ui/LoadingRunners'
import './styles.css'

// 显式预览使用同一个跑步组件，不等待三维资源；默认加载和 classic 回退不受影响。
const preview = new URLSearchParams(window.location.search).get('loader') === 'preview'
createRoot(document.getElementById('root')!).render(preview ? (
  <div className="loading-screen" aria-label="加载动画预览，进度示意为 64%">
    <div className="loading-bar-wrap">
      <LoadingRunners />
      <div className="loading-bar"><div className="loading-bar-fill" style={{ width: '64%' }} /></div>
      <span className="loading-pct">64%</span>
    </div>
  </div>
) : <App />)
