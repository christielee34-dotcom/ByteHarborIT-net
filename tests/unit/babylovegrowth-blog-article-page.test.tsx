// @polsia:user-owned
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getBlogArticleResult: vi.fn(),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

vi.mock('@/lib/business/babylovegrowth-blog', () => ({
  getBlogArticleResult: mocks.getBlogArticleResult,
}));
vi.mock('next/navigation', () => ({ notFound: mocks.notFound }));

import ArticlePage, { generateMetadata, generateStaticParams } from '@/app/blog/[slug]/page';
import { ArticleCard } from '@/app/blog/components/ArticleCard';
import type { BlogArticle, BlogArticleSummary } from 'babylovegrowth-next-js-blog';

const publishedArticle: BlogArticle = {
  id: 7,
  title: 'Wi-Fi keeps disconnecting: troubleshooting guide',
  slug: 'wifi-keeps-disconnecting',
  hero_image_url: 'https://images.example.test/wifi-router.jpg',
  languageCode: 'en',
  meta_description: 'Sample metadata for the published article fixture.',
  excerpt: 'Sample article excerpt.',
  orgWebsite: '',
  created_at: '2026-12-06T16:00:00.000Z',
  updated_at: '2026-12-06T16:00:00.000Z',
  published_at: '2026-12-06T16:00:00.000Z',
  published: true,
  seedKeyword: 'Wi-Fi',
  keywords: ['Router troubleshooting'],
  content_markdown: 'Sample article fixture content.',
  content_html:
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"Wi-Fi keeps disconnecting: troubleshooting guide"}</script><h1>Wi-Fi keeps disconnecting: troubleshooting guide</h1><p>Full article body fixture marker.</p><figure><img src="https://images.example.test/wifi-step.jpg" alt="Router network settings" /></figure>',
  jsonLd: { '@type': 'Article' },
  faqJsonLd: null,
};

const articleSummary: BlogArticleSummary = publishedArticle;

beforeEach(() => {
  mocks.getBlogArticleResult.mockReset();
});

describe('BabyLoveGrowth blog article page', () => {
  it('links the listing card to the full article route', () => {
    const html = renderToStaticMarkup(<ArticleCard article={articleSummary} />);

    expect(html).toContain('href="/blog/wifi-keeps-disconnecting"');
  });

  it('renders the provider HTML once with article date, tags, and SEO metadata', async () => {
    mocks.getBlogArticleResult.mockResolvedValue({ status: 'ready', article: publishedArticle });

    const page = await ArticlePage({ params: Promise.resolve({ slug: publishedArticle.slug }) });
    const html = renderToStaticMarkup(page);
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: publishedArticle.slug }),
    });

    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html.match(/<script type="application\/ld\+json">/g)).toHaveLength(1);
    expect(html).toContain('Full article body fixture marker.');
    expect(html).toContain('src="https://images.example.test/wifi-step.jpg"');
    expect(html).toContain('<time dateTime="2026-12-06T16:00:00.000Z"');
    expect(html).toContain('Wi-Fi');
    expect(html).toContain('Router troubleshooting');

    expect(metadata.title).toEqual({ absolute: publishedArticle.title });
    expect(metadata.description).toBe(publishedArticle.meta_description);
    expect(metadata.alternates?.canonical).toBe(
      'https://byteharborit.net/blog/wifi-keeps-disconnecting',
    );
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      title: publishedArticle.title,
      description: publishedArticle.meta_description,
      url: 'https://byteharborit.net/blog/wifi-keeps-disconnecting',
      publishedTime: publishedArticle.published_at,
      images: [{ url: publishedArticle.hero_image_url }],
    });
  });

  it('renders the reported microphone article slug through the shared article route', async () => {
    const microphoneArticle: BlogArticle = {
      ...publishedArticle,
      slug: 'microphone-not-working',
      title: 'Microphone not working',
      content_html:
        '<script type="application/ld+json">{"@type":"Article"}</script><h1>Microphone not working</h1><p>Fixture article body.</p>',
    };
    mocks.getBlogArticleResult.mockResolvedValue({ status: 'ready', article: microphoneArticle });

    const page = await ArticlePage({ params: Promise.resolve({ slug: microphoneArticle.slug }) });
    const html = renderToStaticMarkup(page);
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: microphoneArticle.slug }),
    });

    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html.match(/<script type="application\/ld\+json">/g)).toHaveLength(1);
    expect(html).toContain('Fixture article body.');
    expect(html).toContain('Microphone not working');
    expect(metadata.alternates?.canonical).toBe(
      'https://byteharborit.net/blog/microphone-not-working',
    );
    expect(await generateStaticParams()).toEqual([]);
  });

  it.each([
    { label: 'missing', status: 'not-found' },
    { label: 'unpublished', status: 'not-found' },
  ] as const)('returns not-found for a $label article', async ({ status }) => {
    mocks.getBlogArticleResult.mockResolvedValue({ status });

    await expect(
      ArticlePage({ params: Promise.resolve({ slug: publishedArticle.slug }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
  });
});
