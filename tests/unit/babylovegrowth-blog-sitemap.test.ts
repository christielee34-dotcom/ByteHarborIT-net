// @polsia:user-owned
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getBlogSitemapEntriesResult: vi.fn() }));

vi.mock('@/lib/business/babylovegrowth-blog', () => ({
  getBlogSitemapEntriesResult: mocks.getBlogSitemapEntriesResult,
}));

import { GET } from '@/app/blog/sitemap.xml/route';

beforeEach(() => {
  mocks.getBlogSitemapEntriesResult.mockReset();
});

describe('BabyLoveGrowth blog sitemap', () => {
  it('returns absolute published article URLs with one-hour caching', async () => {
    mocks.getBlogSitemapEntriesResult.mockResolvedValue({
      status: 'ready',
      entries: [
        {
          slug: 'microphone-not-working',
          created_at: '2026-12-06T15:00:00.000Z',
          updated_at: '2026-12-06T16:00:00.000Z',
          published_at: '2026-12-06T16:00:00.000Z',
          languageCode: 'en',
        },
      ],
    });

    const response = await GET();
    const xml = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toContain('s-maxage=3600');
    expect(xml).toContain('<loc>https://byteharborit.net/blog/microphone-not-working</loc>');
    expect(xml).toContain('<lastmod>2026-12-06T16:00:00.000Z</lastmod>');
  });

  it.each(['missing-api-key', 'request-failed'] as const)(
    'returns a safe retryable response for %s',
    async (status) => {
      mocks.getBlogSitemapEntriesResult.mockResolvedValue({ status });

      const response = await GET();
      const body = await response.text();

      expect(response.status).toBe(503);
      expect(response.headers.get('Cache-Control')).toBe('no-store');
      expect(body).toBe('Blog sitemap temporarily unavailable.');
    },
  );
});
