// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import sitemap from '@astrojs/sitemap';

const isDev = process.env.NODE_ENV !== 'production';

// https://astro.build/config
export default defineConfig({
  site: 'https://harunakajima.com',
  // Keep default `ignore`: `always` breaks Keystatic (/keystatic + /api/keystatic/*).
  // Canonicals/internal links still use trailing slashes via localizedPath().
  redirects: {
    '/blog': '/about/',
    '/jp/blog': '/jp/about/',
    '/ja': '/jp/',
    '/ja/blog': '/jp/about/',
    '/es/blog': '/es/about/',
    '/zh/blog': '/zh/about/',
    '/en': '/',
    '/en/about': '/about/',
    '/en/contact': '/contact/',
    '/en/privacy': '/privacy/',
    '/en/works': '/works/',
  },
  integrations: [
    react(),
    markdoc(),
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          jp: 'ja',
          es: 'es',
          zh: 'zh-Hans',
        },
      },
    }),
    ...(isDev ? [keystatic()] : []),
  ],
});
