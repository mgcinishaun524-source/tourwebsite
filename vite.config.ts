import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {resolveSiteOrigin, seoFilesPlugin} from './seo.plugin';

export default defineConfig(({mode}) => {
  const env = {...process.env, ...loadEnv(mode, process.cwd(), '')} as Record<string, string>;
  return {
    // Same origin for client-side canonicals/JSON-LD as for the sitemap.
    define: {
      'import.meta.env.VITE_SITE_URL': JSON.stringify(resolveSiteOrigin(env)),
    },
    plugins: [
      react(),
      tailwindcss(),
      seoFilesPlugin(env),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    build: {
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('@supabase/')) return 'vendor-supabase';
            if (id.includes('gsap') || id.includes('lenis') || id.includes('/motion/')) {
              return 'vendor-motion';
            }
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('react-router') || id.includes('react-dom') || id.includes('/react/')) {
              return 'vendor-react';
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
