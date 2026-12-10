// @polsia:user-owned
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import type { BlogArticle, BlogArticleSummary } from 'babylovegrowth-next-js-blog';
import {
  getBlogArticlesByTagResult,
  getBlogArticleResult,
  getBlogIndexResult,
  getBlogSitemapEntriesResult,
} from '@/lib/business/babylovegrowth-blog';

function article(
  id: number,
  publishedAt: string,
  published: boolean,
): BlogArticleSummary {
  return {
    id,
    title: `Article ${id}`,
    slug: `article-${id}`,
    hero_image_url: '',
    languageCode: 'en',
    meta_description: 'Summary',
    excerpt: 'Excerpt',
    orgWebsite: '',
    created_at: publishedAt,
    updated_at: publishedAt,
    published_at: publishedAt,
    published,
    seedKeyword: null,
    keywords: [],
  };
}

function fullArticle(published: boolean): BlogArticle {
  return {
    ...article(7, '2026-12-06T16:00:00.000Z', published),
    slug: 'wifi-keeps-disconnecting',
    title: 'Wi-Fi keeps disconnecting: troubleshooting guide',
    hero_image_url: 'https://images.example.test/wifi-router.jpg',
    meta_description: 'Sample metadata for the published article fixture.',
    content_markdown: 'Sample article fixture content.',
    content_html: '<script type="application/ld+json">{"@type":"Article"}</script><h1>Wi-Fi keeps disconnecting: troubleshooting guide</h1><p>Sample article fixture content.</p>',
    jsonLd: { '@type': 'Article' },
    faqJsonLd: null,
    seedKeyword: 'Wi-Fi',
    keywords: ['Router troubleshooting'],
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('BabyLoveGrowth blog index', () => {
  it('reports missing configuration without making a request', async () => {
    vi.stubEnv('BABYLOVEGROWTH_BLOG_API_KEY', '');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(getBlogIndexResult()).resolves.toEqual({ status: 'missing-api-key' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns blog-specific failure state without forwarding upstream error text', async () => {
    vi.stubEnv('BABYLOVEGROWTH_BLOG_API_KEY', 'sample-test-key');
    const fetchMock = vi.fn(async () => new Response('upstream diagnostic text', { status: 503 }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await getBlogIndexResult();

    expect(result).toEqual({ status: 'request-failed' });
    expect(JSON.stringify(result)).not.toContain('sample-test-key');
    expect(JSON.stringify(result)).not.toContain('upstream diagnostic text');
  });

  it.each([401, 429, 503])('handles upstream HTTP %i without exposing credentials', async (status) => {
    const testKey = 'sample-test-key';
    vi.stubEnv('BABYLOVEGROWTH_BLOG_API_KEY', testKey);
    const fetchMock = vi.fn(async () => new Response(testKey, { status }));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.stubGlobal('fetch', fetchMock);

    await expect(getBlogIndexResult()).resolves.toEqual({ status: 'request-failed' });

    expect(errorSpy.mock.calls.flat().join(' ')).not.toContain(testKey);
  });

  it('returns only published articles newest first and configures a one-hour server cache', async () => {
    vi.stubEnv('BABYLOVEGROWTH_BLOG_API_KEY', 'sample-test-key');
    const articles = [
      article(1, '2026-01-01T00:00:00.000Z', true),
      article(2, '2026-03-01T00:00:00.000Z', false),
      article(3, '2026-02-01T00:00:00.000Z', true),
    ];
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(articles), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await getBlogIndexResult();

    expect(result.status).toBe('ready');
    if (result.status !== 'ready') throw new Error('Expected articles to be available');
    expect(result.articles.map(({ id }) => id)).toEqual([3, 1]);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.babylovegrowth.ai/api/integrations/v1/articles?limit=50&offset=0',
      expect.objectContaining({
        headers: expect.objectContaining({ 'X-API-Key': 'sample-test-key' }),
        next: { revalidate: 3600 },
      }),
    );
  });
});

describe('BabyLoveGrowth blog article', () => {
  it('fetches article content on the server with a one-hour cache', async () => {
    vi.stubEnv('BABYLOVEGROWTH_BLOG_API_KEY', 'sample-test-key');
    const publishedArticle = fullArticle(true);
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify(publishedArticle), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await getBlogArticleResult('wifi-keeps-disconnecting');

    expect(result).toEqual({ status: 'ready', article: publishedArticle });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.babylovegrowth.ai/api/integrations/v1/articles/by-slug/wifi-keeps-disconnecting',
      expect.objectContaining({
        headers: expect.objectContaining({ 'X-API-Key': 'sample-test-key' }),
        next: { revalidate: 3600 },
      }),
    );
  });

  it('returns not-found for missing and unpublished articles', async () => {
    vi.stubEnv('BABYLOVEGROWTH_BLOG_API_KEY', 'sample-test-key');
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(fullArticle(false)), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(getBlogArticleResult('missing-article')).resolves.toEqual({ status: 'not-found' });
    await expect(getBlogArticleResult('wifi-keeps-disconnecting')).resolves.toEqual({
      status: 'not-found',
    });
  });

  it('keeps an unconfigured integration from making an upstream request', async () => {
    vi.stubEnv('BABYLOVEGROWTH_BLOG_API_KEY', '');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(getBlogArticleResult('wifi-keeps-disconnecting')).resolves.toEqual({
      status: 'missing-api-key',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([401, 429, 503])('handles article upstream HTTP %i without exposing credentials', async (status) => {
    const testKey = 'sample-test-key';
    vi.stubEnv('BABYLOVEGROWTH_BLOG_API_KEY', testKey);
    const fetchMock = vi.fn(async () => new Response(testKey, { status }));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.stubGlobal('fetch', fetchMock);

    await expect(getBlogArticleResult('microphone-not-working')).resolves.toEqual({
      status: 'request-failed',
    });

    expect(errorSpy.mock.calls.flat().join(' ')).not.toContain(testKey);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.babylovegrowth.ai/api/integrations/v1/articles/by-slug/microphone-not-working',
      expect.objectContaining({ next: { revalidate: 3600 } }),
    );
  });

  it('returns only published tag matches and caches the read for one hour', async () => {
    vi.stubEnv('BABYLOVEGROWTH_BLOG_API_KEY', 'sample-test-key');
    const articles = [
      { ...article(1, '2026-01-01T00:00:00.000Z', true), seedKeyword: 'Microphone', keywords: [] },
      { ...article(2, '2026-02-01T00:00:00.000Z', true), seedKeyword: null, keywords: ['MICROPHONE'] },
      { ...article(3, '2026-03-01T00:00:00.000Z', false), seedKeyword: 'Microphone', keywords: [] },
    ];
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(articles), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await getBlogArticlesByTagResult('microphone');

    expect(result).toMatchObject({ status: 'ready', articles: [{ id: 2 }, { id: 1 }] });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/articles?limit=50&offset=0'),
      expect.objectContaining({ next: { revalidate: 3600 } }),
    );
  });

  it.each([401, 429, 503])('handles sitemap upstream HTTP %i without throwing', async (status) => {
    vi.stubEnv('BABYLOVEGROWTH_BLOG_API_KEY', 'sample-test-key');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('upstream error', { status })));

    await expect(getBlogSitemapEntriesResult()).resolves.toEqual({ status: 'request-failed' });
  });
});
