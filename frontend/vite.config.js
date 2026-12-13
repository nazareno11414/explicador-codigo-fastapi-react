import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Todo lo que empiece con /api se lo pasa al backend de FastAPI.
    // Así en React hacés fetch("/api/explicar") y no tenés problemas de CORS.
    proxy: {
      '/api': 'http://127.0.0.1:8000',
    },
  },
})
