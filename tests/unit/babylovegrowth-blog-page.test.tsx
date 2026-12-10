// @polsia:user-owned
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BlogArticleSummary } from 'babylovegrowth-next-js-blog';

const mocks = vi.hoisted(() => ({ getBlogIndexResult: vi.fn() }));

vi.mock('@/lib/business/babylovegrowth-blog', () => ({
  getBlogIndexResult: mocks.getBlogIndexResult,
}));

import BlogIndexPage from '@/app/blog/page';

beforeEach(() => {
  mocks.getBlogIndexResult.mockReset();
});

describe('BabyLoveGrowth blog index availability UI', () => {
  it('renders blog-specific feedback when the server key is missing', async () => {
    mocks.getBlogIndexResult.mockResolvedValue({ status: 'missing-api-key' });

    const page = await BlogIndexPage({ searchParams: Promise.resolve({}) });
    const html = renderToStaticMarkup(page);

    expect(html).toContain('The ByteHarbor blog is unavailable');
    expect(html).not.toContain('Something went wrong');
  });

  it('renders blog-specific feedback when the upstream request fails', async () => {
    mocks.getBlogIndexResult.mockResolvedValue({ status: 'request-failed' });

    const page = await BlogIndexPage({ searchParams: Promise.resolve({}) });
    const html = renderToStaticMarkup(page);

    expect(html).toContain('The ByteHarbor blog could not load articles right now.');
    expect(html).not.toContain('Something went wrong');
  });

  it('uses the empty state only after a successful empty article response', async () => {
    mocks.getBlogIndexResult.mockResolvedValue({ status: 'ready', articles: [] });

    const page = await BlogIndexPage({ searchParams: Promise.resolve({}) });
    const html = renderToStaticMarkup(page);

    expect(html).toContain('No articles have been published yet.');
  });

  it('lists a published article with its image, date, excerpt, and article link', async () => {
    const article: BlogArticleSummary = {
      id: 17,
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
    mocks.getBlogIndexResult.mockResolvedValue({ status: 'ready', articles: [article] });

    const page = await BlogIndexPage({ searchParams: Promise.resolve({}) });
    const html = renderToStaticMarkup(page);

    expect(html).toContain('Microphone not working');
    expect(html).toContain('Check the microphone settings and connection.');
    expect(html).toContain('<time dateTime="2026-12-06T16:00:00.000Z"');
    expect(html).toContain('href="/blog/microphone-not-working"');
    expect(html).toContain('microphone.jpg');
  });
});
