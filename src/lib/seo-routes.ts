// @polsia:user-owned — programmatic SEO URLs for /sitemap.xml: dynamic [slug]
// pages (e.g. /champions/[slug]) that aren't in the nav menu. Edit this file,
// never src/app/sitemap.ts (framework-owned). Return one entry per page with an
// app-absolute `path` ('/...'); may be async to fetch data. Return [] if none.
//
//   export async function seoRoutes(): Promise<SeoRoute[]> {
//     const items = await getItems();
//     return items.map((i) => ({ path: `/items/${i.slug}`, priority: 0.6 }));
//   }
import 'server-only';
import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { getBlogSitemapEntriesResult } from '@/lib/business/babylovegrowth-blog';
import { builtInGuides } from '@/lib/business/guide-directory';
import { prisma } from '@/lib/db';

/** App-absolute `path` (e.g. /items/aatrox) + optional Next sitemap fields. */
export type SeoRoute = { path: string } & Omit<MetadataRoute.Sitemap[number], 'url'>;

const reservedPageSlugs = new Set([
  'admin',
  'api',
  'checkout',
  'dashboard',
  'example',
  'faq',
  'guides',
  'health',
  'it-consulting',
  'login',
  'profile',
  'request',
  'signup',
]);

export async function seoRoutes(): Promise<SeoRoute[]> {
  await connection();
  const guides = await prisma.publishedGuide.findMany({
    where: { isPublished: true },
    select: { slug: true, updatedAt: true },
    orderBy: { publishedAt: 'desc' },
  });

  const builtInRoutes = builtInGuides.map((guide) => ({
    path: guide.href,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));
  const blogResult = await getBlogSitemapEntriesResult();
  const blogRoutes = (blogResult.status === 'ready' ? blogResult.entries : []).map((article) => ({
    path: `/blog/${article.slug}`,
    lastModified: article.updated_at,
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }));

  return [
    ...blogRoutes,
    ...guides
      .filter((guide) => !reservedPageSlugs.has(guide.slug))
      .map((guide) => ({
        path: `/${guide.slug}`,
        lastModified: guide.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })),
    ...builtInRoutes,
  ];
}
