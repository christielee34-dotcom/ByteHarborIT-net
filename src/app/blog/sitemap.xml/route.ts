import { getBlogSitemapEntriesResult } from '@/lib/business/babylovegrowth-blog';
import { BLOG_BASE_PATH, SITE_URL } from '../constants';

export const revalidate = 3600;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET(): Promise<Response> {
  const result = await getBlogSitemapEntriesResult();
  if (result.status !== 'ready') {
    return new Response('Blog sitemap temporarily unavailable.', {
      status: 503,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  const baseUrl = SITE_URL;
  const entries = result.entries;

  const urls = entries
    .map((entry) => {
      const loc = escapeXml(`${baseUrl}${BLOG_BASE_PATH}/${entry.slug}`);
      const date = new Date(entry.updated_at);
      const lastmod = Number.isNaN(date.getTime())
        ? ''
        : `\n    <lastmod>${date.toISOString()}</lastmod>`;
      return `  <url>\n    <loc>${loc}</loc>${lastmod}\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=3600',
    },
  });
}
