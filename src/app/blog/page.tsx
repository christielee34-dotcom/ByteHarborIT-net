import type { BlogArticleSummary } from 'babylovegrowth-next-js-blog';
import type { Metadata } from 'next';
import { getBlogIndexResult } from '@/lib/business/babylovegrowth-blog';
import { ArticleCard } from './components/ArticleCard';
import { Pagination } from './components/Pagination';
import { BLOG_BASE_PATH, SITE_NAME } from './constants';
import { paginate, parsePage } from './pagination';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} Blog` },
  description: 'Practical IT consulting and DIY troubleshooting tips from ByteHarbor.',
};

function BlogArticleIndex({ articles, page }: { articles: BlogArticleSummary[]; page: number }) {
  const { items, info } = paginate(articles, page);

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-card px-5 py-6 text-muted-foreground">
        No articles have been published yet.
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
      <Pagination basePath={BLOG_BASE_PATH} info={info} />
    </>
  );
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const result = await getBlogIndexResult();

  return (
    <main className="bh-blog min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <header className="mb-10 max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            ByteHarbor / Field notes
          </p>
          <h1 className="font-display text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
            Practical tech help
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            DIY troubleshooting and clear advice for the devices you use every day.
          </p>
        </header>

        {result.status === 'ready' ? (
          <BlogArticleIndex articles={result.articles} page={parsePage(page)} />
        ) : (
          <p
            role="alert"
            className="rounded-xl border border-border bg-card px-5 py-6 text-muted-foreground"
          >
            {result.status === 'missing-api-key'
              ? 'The ByteHarbor blog is unavailable because its publishing connection is not configured. Please try again later.'
              : 'The ByteHarbor blog could not load articles right now. Please try again later.'}
          </p>
        )}
      </div>
    </main>
  );
}
