import type { Plugin } from 'vite';
import { DESTINATIONS, EXPERIENCES, JOURNAL_ARTICLES, PACKAGES } from './src/data/siteData';

/**
 * Emits sitemap.xml and robots.txt into dist/ at build time.
 *
 * The public origin comes from VITE_SITE_URL (preferred) or APP_URL.
 * Portals, auth, checkout and the sample accommodation detail pages are left out
 * on purpose: those routes are noindex.
 */
const STATIC_PATHS = [
  '/',
  '/about',
  '/tours',
  '/experiences',
  '/packages',
  '/destinations',
  '/accommodation',
  '/transport',
  '/journal',
  '/contact',
  '/book',
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function sitemapPaths(): string[] {
  return [
    ...STATIC_PATHS,
    ...EXPERIENCES.map((e) => `/experiences/${e.slug}`),
    ...PACKAGES.map((p) => `/packages/${p.slug}`),
    ...DESTINATIONS.map((d) => `/destinations/${d.slug}`),
    ...JOURNAL_ARTICLES.map((a) => `/journal/${a.slug}`),
  ];
}

export function buildSitemapXml(origin: string): string {
  const urls = sitemapPaths()
    .map((p) => `  <url><loc>${escapeXml(`${origin}${p}`)}</loc></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildRobotsTxt(origin: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /portal/',
    'Disallow: /auth',
    'Disallow: /checkout',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}

/**
 * Public origin for canonicals, sitemap and robots.txt:
 * VITE_SITE_URL if set, else the production domain Vercel exposes to every
 * build (VERCEL_PROJECT_PRODUCTION_URL), else APP_URL, else localhost.
 */
export function resolveSiteOrigin(env: Record<string, string>): string {
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '';
  return (env.VITE_SITE_URL || vercel || env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
}

export function seoFilesPlugin(env: Record<string, string>): Plugin {
  const origin = resolveSiteOrigin(env);
  return {
    name: 'transcend-seo-files',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', origin);
    },
    generateBundle() {
      if (this.meta.watchMode) return;
      if (origin.includes('localhost')) {
        this.warn(
          'No VITE_SITE_URL or Vercel production URL: sitemap.xml and robots.txt will point at localhost.',
        );
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemapXml(origin) });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobotsTxt(origin) });
    },
  };
}
