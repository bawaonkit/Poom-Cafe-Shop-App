import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Lab 09: ระหว่างพัฒนา ส่ง /api ต่อไปยัง Express API (port 3001)
    proxy: { '/api': 'http://localhost:3001' },
  },
})
