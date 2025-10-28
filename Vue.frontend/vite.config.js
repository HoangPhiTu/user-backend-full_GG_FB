import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path' // Thêm dòng này

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/oauth2': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  },
  // THÊM PHẦN NÀY ĐỂ SỬA LỖI
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})