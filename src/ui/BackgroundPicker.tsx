import { useBackgroundTheme, type BackgroundTheme } from '../backgroundTheme'
import './BackgroundPicker.css'

const OPTIONS: { id: BackgroundTheme; label: string }[] = [
  { id: 'black', label: '暗黑' },
  { id: 'olive', label: '橄榄绿' },
  { id: 'gradient', label: '柔和渐变' },
]

export default function BackgroundPicker() {
  const theme = useBackgroundTheme((s) => s.theme)
  const setTheme = useBackgroundTheme((s) => s.setTheme)
  return (
    <aside className="bg-picker" aria-label="选择背景">
      <span className="bg-picker-label">背景</span>
      <div className="bg-picker-options" role="group" aria-label="背景颜色">
        {OPTIONS.map(({ id, label }) => (
          <button key={id} type="button" className={`bg-picker-button ${id}`} aria-label={label} aria-pressed={theme === id} title={label} onClick={() => setTheme(id)}>
            <span className="bg-picker-swatch" aria-hidden="true" />
          </button>
        ))}
      </div>
      <span className="bg-picker-current" aria-live="polite">{OPTIONS.find((o) => o.id === theme)?.label}</span>
    </aside>
  )
}
