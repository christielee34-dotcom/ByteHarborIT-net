import type { BlogArticleSummary } from 'babylovegrowth-next-js-blog';
import Image from 'next/image';
import Link from 'next/link';
import { BLOG_BASE_PATH } from '../constants';
import { formatDate } from '../format';

export function ArticleCard({ article }: { article: BlogArticleSummary }) {
  return (
    <Link
      href={`${BLOG_BASE_PATH}/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground transition hover:-translate-y-0.5 hover:shadow-md"
    >
      {article.hero_image_url ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
          <Image
            src={article.hero_image_url}
            alt={article.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <time dateTime={article.published_at} className="text-xs font-medium text-muted-foreground">
          {formatDate(article.published_at)}
        </time>
        <h2 className="mt-2 font-display text-xl font-medium leading-snug text-foreground transition group-hover:text-primary">
          {article.title}
        </h2>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {article.excerpt || article.meta_description}
        </p>
      </div>
    </Link>
  );
}
