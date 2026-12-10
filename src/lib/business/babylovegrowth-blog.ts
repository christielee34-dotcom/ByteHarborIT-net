import 'server-only';
import {
  type BlogArticle,
  type BlogArticleSummary,
  BlogClient,
  type BlogSitemapEntry,
  slugify,
} from 'babylovegrowth-next-js-blog';
import { REVALIDATE_SECONDS } from '@/app/blog/constants';

const BLOG_API_BASE_URL = 'https://api.babylovegrowth.ai/api/integrations/v1';

function createBlogClient(): BlogClient {
  return new BlogClient({
    apiKey: process.env.BABYLOVEGROWTH_BLOG_API_KEY,
    baseUrl: BLOG_API_BASE_URL,
    revalidate: REVALIDATE_SECONDS,
  });
}

function reportRequestFailure(route: string, error: unknown): void {
  const errorName = error instanceof Error ? error.name : 'UnknownError';
  // Do not log upstream response bodies or request headers; either could contain credentials.
  console.error(`${route} failed`, errorName);
}

type BlogFailure = { status: 'missing-api-key' | 'request-failed' };

async function getPublishedArticles(): Promise<
  { status: 'ready'; articles: BlogArticleSummary[] } | BlogFailure
> {
  if (!process.env.BABYLOVEGROWTH_BLOG_API_KEY) return { status: 'missing-api-key' };

  try {
    const articles = await createBlogClient().getAllArticles();
    return {
      status: 'ready',
      articles: articles
        .filter((article) => article.published === true)
        .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at)),
    };
  } catch (error) {
    reportRequestFailure('GET /blog', error);
    return { status: 'request-failed' };
  }
}

export type BlogIndexResult = { status: 'ready'; articles: BlogArticleSummary[] } | BlogFailure;

export async function getBlogIndexResult(): Promise<BlogIndexResult> {
  return getPublishedArticles();
}

export type BlogArticleResult =
  | { status: 'ready'; article: BlogArticle }
  | { status: 'not-found' }
  | BlogFailure;

export async function getBlogArticleResult(slug: string): Promise<BlogArticleResult> {
  if (!process.env.BABYLOVEGROWTH_BLOG_API_KEY) return { status: 'missing-api-key' };

  try {
    const article = await createBlogClient().getArticleBySlug(slug);
    if (!article || article.published !== true) return { status: 'not-found' };
    if (typeof article.content_html !== 'string') throw new Error('Invalid article content');

    return {
      status: 'ready',
      article: {
        ...article,
        keywords: Array.isArray(article.keywords)
          ? article.keywords.filter((keyword): keyword is string => typeof keyword === 'string')
          : [],
        seedKeyword: typeof article.seedKeyword === 'string' ? article.seedKeyword : null,
      },
    };
  } catch (error) {
    reportRequestFailure('GET /blog/[slug]', error);
    return { status: 'request-failed' };
  }
}

export async function getBlogArticlesByTagResult(
  tagSlug: string,
): Promise<{ status: 'ready'; articles: BlogArticleSummary[] } | BlogFailure> {
  const result = await getPublishedArticles();
  if (result.status !== 'ready') return result;

  const normalizedTag = slugify(tagSlug);
  return {
    status: 'ready',
    articles: result.articles.filter((article) =>
      [article.seedKeyword, ...article.keywords]
        .filter((keyword): keyword is string => typeof keyword === 'string' && keyword.length > 0)
        .some((keyword) => slugify(keyword) === normalizedTag),
    ),
  };
}

export async function getBlogSitemapEntriesResult(): Promise<
  { status: 'ready'; entries: BlogSitemapEntry[] } | BlogFailure
> {
  if (!process.env.BABYLOVEGROWTH_BLOG_API_KEY) return { status: 'missing-api-key' };

  try {
    return { status: 'ready', entries: await createBlogClient().getSitemapEntries() };
  } catch (error) {
    reportRequestFailure('GET /blog/sitemap.xml', error);
    return { status: 'request-failed' };
  }
}
