import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createElement } from 'react';
import { getBlogArticleResult } from '@/lib/business/babylovegrowth-blog';
import { TagList } from '../components/TagList';
import { BLOG_BASE_PATH, SITE_URL } from '../constants';
import { formatDate } from '../format';
import '../blog-content.css';

export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

function ArticleContent({ html }: { html: string }) {
  const htmlProps = {
    // biome-ignore lint/security/noDangerouslySetInnerHtml: BabyLoveGrowth supplies sanitized HTML with the article's JSON-LD.
    dangerouslySetInnerHTML: { __html: html },
  };

  return createElement('div', {
    className: 'blog-content text-foreground',
    ...htmlProps,
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getBlogArticleResult(slug);
  if (result.status !== 'ready') return {};
  const { article } = result;
  const canonical = `${SITE_URL}${BLOG_BASE_PATH}/${article.slug}`;
  return {
    title: { absolute: article.title },
    description: article.meta_description,
    alternates: { canonical },
    openGraph: {
      type: 'article',
      title: article.title,
      description: article.meta_description,
      url: canonical,
      images: article.hero_image_url ? [{ url: article.hero_image_url }] : undefined,
      publishedTime: article.published_at,
      modifiedTime: article.updated_at,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.meta_description,
      images: article.hero_image_url ? [article.hero_image_url] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getBlogArticleResult(slug);
  if (result.status === 'not-found') notFound();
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
            {result.status === 'missing-api-key'
              ? 'The ByteHarbor blog is unavailable because its publishing connection is not configured. Please try again later.'
              : 'The ByteHarbor article could not load right now. Please try again later.'}
          </p>
        </div>
      </main>
    );
  }
  const { article } = result;

  return (
    <main className="bh-blog min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href={BLOG_BASE_PATH}
          className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          ← All articles
        </Link>

        <article className="mt-7">
          <header className="mb-6">
            <time
              dateTime={article.published_at}
              className="block text-sm font-medium text-muted-foreground"
            >
              {formatDate(article.published_at)}
            </time>
          </header>

          {article.hero_image_url ? (
            <div className="relative mb-9 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-muted">
              <Image
                src={article.hero_image_url}
                alt={article.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          ) : null}

          <ArticleContent html={article.content_html} />

          <footer className="mt-12 border-t border-border pt-6">
            <TagList keywords={[article.seedKeyword ?? '', ...article.keywords]} />
          </footer>
        </article>
      </div>
    </main>
  );
}
