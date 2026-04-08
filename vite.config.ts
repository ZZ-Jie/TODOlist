import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // 保持相对路径，便于在 Tauri/Electron 这种本地文件协议下运行
  base: './',
  // Tauri 相关配置
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
  },
  envPrefix: ['VITE_', 'TAURI_'],
  build: {
    // 开启 minify，减小文件体积
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // 移除 console，进一步减小体积
        drop_debugger: true,
      },
    },
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    // 代码分割策略
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react')) return 'react-vendor';
            return 'vendor';
          }
        },
      },
    },
    // 提升 chunk 限制
    chunkSizeWarningLimit: 1000,
  },
})
