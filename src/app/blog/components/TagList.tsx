import { slugify } from 'babylovegrowth-next-js-blog';
import Link from 'next/link';
import { BLOG_BASE_PATH } from '../constants';

export function TagList({ keywords }: { keywords: string[] }) {
  const unique = Array.from(
    new Map(
      keywords
        .map((keyword) => keyword.trim())
        .filter(Boolean)
        .map((keyword) => [slugify(keyword), keyword] as const),
    ).entries(),
  ).filter(([slug]) => slug.length > 0);

  if (unique.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {unique.map(([slug, label]) => (
        <Link
          key={slug}
          href={`${BLOG_BASE_PATH}/tag/${slug}`}
          className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition hover:bg-accent hover:text-accent-foreground"
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
