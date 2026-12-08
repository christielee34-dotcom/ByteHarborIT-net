// @polsia:user-owned — footer navigation link that resets scroll on route change.

'use client';

import Link from 'next/link';

export function BlogFooterLink() {
  return (
    <Link
      href="/blog"
      scroll={false}
      onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}
    >
      Blog
    </Link>
  );
}
