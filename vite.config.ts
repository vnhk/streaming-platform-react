import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    // In dev mode, enable HTTPS so Secure session cookies from the Spring Boot
    // backend (https://localhost:8091) are shared with this dev server.
    ...(command === 'serve' ? [basicSsl()] : []),
  ],
  // dev:   served at https://localhost:5173/  (no prefix — proxy would catch it otherwise)
  // build: assets reference /api/streaming/react-player/ so Spring can serve them
  base: command === 'build' ? '/api/streaming/react-player/' : '/',
  build: {
    // Outputs to target/ so Maven picks it up via <resource><directory>target/generated-resources</directory>
    outDir: 'target/generated-resources/static/streaming-react',
    emptyOutDir: true,
  },
  server: {
    // Dev mode: proxy API + WS calls to the Spring Boot backend
    proxy: {
      '/api': {
        target: 'https://127.0.0.1:8091',
        changeOrigin: true,
        secure: false,
      },
      '/storage': {
        target: 'https://127.0.0.1:8091',
        changeOrigin: true,
        secure: false,
      },
      '/ws': {
        target: 'wss://127.0.0.1:8091',
        ws: true,
        changeOrigin: true,
        secure: false,
      },
    },
  },
}))
