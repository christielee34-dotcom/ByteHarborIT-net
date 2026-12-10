// @polsia:user-owned
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BlogArticleSummary } from 'babylovegrowth-next-js-blog';

const mocks = vi.hoisted(() => ({ getBlogArticlesByTagResult: vi.fn() }));

vi.mock('@/lib/business/babylovegrowth-blog', () => ({
  getBlogArticlesByTagResult: mocks.getBlogArticlesByTagResult,
}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

import TagPage, { generateStaticParams } from '@/app/blog/tag/[slug]/page';

const article: BlogArticleSummary = {
  id: 21,
  title: 'Microphone not working',
  slug: 'microphone-not-working',
  hero_image_url: 'https://images.example.test/microphone.jpg',
  languageCode: 'en',
  meta_description: 'Troubleshoot microphone problems.',
  excerpt: 'Check the microphone settings and connection.',
  orgWebsite: '',
  created_at: '2026-12-06T16:00:00.000Z',
  updated_at: '2026-12-06T16:00:00.000Z',
  published_at: '2026-12-06T16:00:00.000Z',
  published: true,
  seedKeyword: 'Microphone',
  keywords: ['Audio troubleshooting'],
};

beforeEach(() => {
  mocks.getBlogArticlesByTagResult.mockReset();
});

describe('BabyLoveGrowth tag page', () => {
  it('renders published matches and leaves the slug for request-time rendering', async () => {
    mocks.getBlogArticlesByTagResult.mockResolvedValue({ status: 'ready', articles: [article] });

    const page = await TagPage({
      params: Promise.resolve({ slug: 'microphone' }),
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(await generateStaticParams()).toEqual([]);
    expect(html).toContain('href="/blog/microphone-not-working"');
    expect(html).toContain('Check the microphone settings and connection.');
    expect(html).toContain('microphone.jpg');
  });

  it('renders a safe failure state when the source request fails', async () => {
    mocks.getBlogArticlesByTagResult.mockResolvedValue({ status: 'request-failed' });

    const page = await TagPage({
      params: Promise.resolve({ slug: 'microphone' }),
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain('The ByteHarbor blog could not load articles right now.');
  });
});
