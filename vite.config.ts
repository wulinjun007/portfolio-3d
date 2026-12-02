import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // GitHub Pages 项目站点部署在仓库名对应的子路径下。
  base: '/portfolio-3d/',
  plugins: [react()],
  server: { host: true, port: 5173 },
})
