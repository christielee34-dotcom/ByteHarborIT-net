// @polsia:user-owned
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import { selectRecentGuides } from '@/lib/business/home-guide-discovery';
import {
  PublishedGuideDirectory,
  type PublishedGuideSummaryItem,
} from '@/lib/contracts/published-guide';

export function HomeGuideDiscovery() {
  const [guides, setGuides] = useState<PublishedGuideSummaryItem[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    apiFetch('/api/guides', { schema: PublishedGuideDirectory })
      .then(({ items }) => {
        if (active) setGuides(selectRecentGuides(items));
      })
      .catch(() => {
        if (active) setLoadError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bh-home-guide-discovery" aria-labelledby="home-guide-discovery-title">
      <div className="bh-home-guide-discovery-heading">
        <h2 id="home-guide-discovery-title">Recently published guides</h2>
        <Link href="/guides">All guides</Link>
      </div>

      {guides === null && !loadError ? (
        <output className="bh-home-guide-discovery-status" aria-live="polite">
          Loading recent guides…
        </output>
      ) : null}

      {loadError ? (
        <output className="bh-home-guide-discovery-empty" aria-live="polite">
          Recent guides are unavailable right now. <Link href="/guides">Browse all guides</Link>
        </output>
      ) : null}

      {guides !== null && guides.length > 0 ? (
        <ul className="bh-home-guide-cards">
          {guides.map((guide) => (
            <li className="bh-home-guide-card" key={guide.id}>
              <Link href={`/${encodeURIComponent(guide.slug)}`}>
                <span className="bh-home-guide-card-title">{guide.title}</span>
                <span className="bh-home-guide-card-action">Read guide</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {guides !== null && guides.length === 0 ? (
        <output className="bh-home-guide-discovery-empty" aria-live="polite">
          No guides have been published yet. <Link href="/guides">Browse all guides</Link>
        </output>
      ) : null}
    </section>
  );
}
