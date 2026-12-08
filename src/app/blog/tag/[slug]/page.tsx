import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBlogArticlesByTagResult } from '@/lib/business/babylovegrowth-blog';
import { ArticleCard } from '../../components/ArticleCard';
import { Pagination } from '../../components/Pagination';
import { BLOG_BASE_PATH } from '../../constants';
import { paginate, parsePage } from '../../pagination';

export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Articles tagged “${slug}”` };
}

export default async function TagPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page } = await searchParams;
  const result = await getBlogArticlesByTagResult(slug);
  if (result.status !== 'ready') {
    return (
      <main className="bh-blog min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <Link
            href={BLOG_BASE_PATH}
            className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            ← All articles
          </Link>
          <p role="alert" className="mt-7 rounded-xl border border-border bg-card px-5 py-6">
            The ByteHarbor blog could not load articles right now. Please try again later.
          </p>
        </div>
      </main>
    );
  }
  const { articles } = result;
  if (articles.length === 0) {
    notFound();
  }
  const basePath = `${BLOG_BASE_PATH}/tag/${slug}`;
  const { items, info } = paginate(articles, parsePage(page));

  return (
    <main className="bh-blog min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <header className="mb-10">
          <Link
            href={BLOG_BASE_PATH}
            className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            ← All articles
          </Link>
          <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
            #{slug}
          </h1>
          <p className="mt-3 text-muted-foreground">
            {articles.length} {articles.length === 1 ? 'article' : 'articles'}
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>

        <Pagination basePath={basePath} info={info} />
      </div>
    </main>
  );
}
