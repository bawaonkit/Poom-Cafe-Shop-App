import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // ระหว่างพัฒนา ส่ง /api ต่อไปยัง Express API (port 3001) — ตั้งแต่ Lab 10 คือ 10-mongodb-coffee-api
    proxy: { '/api': 'http://localhost:3001' },
  },
})
