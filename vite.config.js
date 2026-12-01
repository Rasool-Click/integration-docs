import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import generateSitemap from 'vite-ssg-sitemap'

export default defineConfig(({ isSsrBuild }) => ({
  base: '/',
  plugins: [
    vue(),
  ],
  ssgOptions: {
    script: 'async',
    dirStyle: 'nested',
    formatting: 'minify',
    includedRoutes(paths, routes) {
      // Guides remain hash-based except the standalone Webhooks page.
      // /linked redirects to / and the catch-all must never be prerendered.
      return paths.filter(path => path === '/' || path === '/webhooks/')
    },
    onFinished() { generateSitemap({ hostname: 'https://docs.wessaal.com/' }) }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: isSsrBuild ? undefined : {
          'vue-core': ['vue', 'vue-router'],
          'unhead': ['@unhead/vue'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
}))
