import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const works = defineCollection({
  loader: glob({ pattern: '*.{md,mdoc}', base: './src/content/works' }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string(),
    titleEs: z.string().optional(),
    titleZh: z.string().optional(),
    order: z.number(),
    status: z.enum(['released', 'preview', 'wip']),
    category: z.enum(['life', 'map', 'creative', 'play']),
    platforms: z.array(z.enum(['ios', 'android', 'web'])),
    summary: z.string(),
    summaryEn: z.string(),
    summaryEs: z.string().optional(),
    summaryZh: z.string().optional(),
    featured: z.boolean().default(false),
    gallery: z.enum(['featured', 'others']).default('others'),
    icon: z.string().optional(),
    screenshots: z.array(z.string()).optional(),
    screenshotsEn: z.array(z.string()).optional(),
    screenshotsEs: z.array(z.string()).optional(),
    screenshotsZh: z.array(z.string()).optional(),
    /** How many screenshots / body images per row (Keystatic may store string) */
    imageColumns: z.union([z.string(), z.number()]).optional(),
    appStore: z.string().url().optional(),
    playStore: z.string().url().optional(),
    webUrl: z.string().url().optional(),
    /** When true, detail-page shots link to webUrl (e.g. feature graphic for web-only works). */
    linkShotsToWeb: z.boolean().default(false),
    /** When true, the last detail-page shot spans the full grid width (e.g. a landscape shot on its own row). */
    wideLastShot: z.boolean().default(false),
    contentEn: z.string().optional(),
    contentEs: z.string().optional(),
    contentZh: z.string().optional(),
  }),
});

export const collections = { works };
