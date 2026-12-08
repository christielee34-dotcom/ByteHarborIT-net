import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ findPublished: vi.fn() }));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/db', () => ({
  prisma: { publishedGuide: { findFirst: mocks.findPublished } },
}));

import { GET as getGuideMetadata } from '@/app/api/guides/[slug]/metadata/route';
import { builtInGuideContent } from '@/lib/business/built-in-guide-content';
import { generateGuidePageMetadata } from '@/lib/business/guide-page-metadata';

const siteUrl = 'https://byteharbor.example.test';
const siteName = 'ByteHarbor';
const guide = {
  slug: 'router-connection-checks',
  title: 'Router connection checks',
  description: 'Careful checks for a home router.',
};

afterEach(() => {
  vi.unstubAllGlobals();
  mocks.findPublished.mockReset();
});

describe('published guide page metadata', () => {
  it('preserves bundled guide metadata without fetching private records', async () => {
    const builtInGuide = builtInGuideContent['laptop-wont-charge'];
    if (!builtInGuide) throw new Error('Expected the bundled laptop charging guide fixture.');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const metadata = await generateGuidePageMetadata(builtInGuide.slug, siteUrl, siteName);

    expect(metadata).toMatchObject({
      title: builtInGuide.title,
      description: builtInGuide.description,
      alternates: { canonical: `${siteUrl}/${builtInGuide.slug}` },
      openGraph: { title: builtInGuide.title, description: builtInGuide.description },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('builds search and Open Graph metadata from a published guide summary', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ title: guide.title, description: guide.description }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const metadata = await generateGuidePageMetadata(guide.slug, siteUrl, siteName);

    expect(metadata).toMatchObject({
      title: guide.title,
      description: guide.description,
      alternates: { canonical: `${siteUrl}/${guide.slug}` },
      openGraph: { title: guide.title, description: guide.description },
    });
    expect(fetchMock).toHaveBeenCalledWith(
      new URL(`/api/guides/${guide.slug}/metadata`, siteUrl),
      { cache: 'no-store' },
    );
  });

  it.each(['draft', 'withdrawn', 'unknown'])(
    'uses generic metadata for a %s guide without leaking private values',
    async () => {
      const privateTitle = 'Private guide title';
      const privateDescription = 'Private draft description';
      const fetchMock = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ title: privateTitle, description: privateDescription }), {
          status: 404,
          headers: { 'content-type': 'application/json' },
        }),
      );
      vi.stubGlobal('fetch', fetchMock);

      const metadata = await generateGuidePageMetadata('private-guide', siteUrl, siteName);

      expect(metadata).toMatchObject({
        title: 'Troubleshooting Guide',
        description: `Practical IT troubleshooting guidance from ${siteName}.`,
        alternates: { canonical: `${siteUrl}/private-guide` },
      });
      expect(JSON.stringify(metadata)).not.toContain(privateTitle);
      expect(JSON.stringify(metadata)).not.toContain(privateDescription);
      expect(metadata.openGraph).toBeUndefined();
    },
  );

  it('queries only published guides and returns only public metadata fields', async () => {
    mocks.findPublished.mockResolvedValue({
      title: guide.title,
      description: guide.description,
      body: 'PRIVATE PAID GUIDE BODY',
      audience: 'Private audience',
    });

    const response = await getGuideMetadata(new Request(`${siteUrl}/api/guides/${guide.slug}/metadata`), {
      params: Promise.resolve({ slug: guide.slug }),
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      title: guide.title,
      description: guide.description,
    });
    expect(mocks.findPublished).toHaveBeenCalledWith({
      where: { slug: guide.slug, isPublished: true },
      select: { title: true, description: true },
    });
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('returns no metadata for a draft, withdrawn, or unknown database record', async () => {
    mocks.findPublished.mockResolvedValue(null);

    const response = await getGuideMetadata(new Request(`${siteUrl}/api/guides/private-guide/metadata`), {
      params: Promise.resolve({ slug: 'private-guide' }),
    });

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: 'not_found' });
    expect(mocks.findPublished).toHaveBeenCalledWith({
      where: { slug: 'private-guide', isPublished: true },
      select: { title: true, description: true },
    });
  });
});
