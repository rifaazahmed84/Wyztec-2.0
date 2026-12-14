import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
export default defineConfig({
  plugins: [react(), ...(process.argv.includes('--ssr') ? [] : [visualizer({ filename: '../.qa/seo/bundle.html', gzipSize: true, brotliSize: true, open: false })])],
  ssr: { noExternal: ['react-helmet-async'] },
  // npm run dev uses a standalone API. vercel dev owns function routing.
  server: process.env.VERCEL === '1' ? {} : {
    proxy: { '/api': 'http://127.0.0.1:3001' },
  },
  build: { chunkSizeWarningLimit: 600 },
});
