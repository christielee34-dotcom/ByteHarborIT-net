// @polsia:user-owned
'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { GuidePurchaseOptions } from '@/components/custom/guide-purchase-options';
import { apiFetch } from '@/lib/api-client';
import {
  type BuiltInGuide,
  classifyPublishedGuide,
  builtInGuides as defaultGuides,
  filterGuideDirectory,
  GUIDE_TOPICS,
  type GuideTopicLabel,
  OTHER_GUIDE_TOPIC,
} from '@/lib/business/guide-directory';
import {
  PublishedGuideDirectory as PublishedGuideDirectorySchema,
  type PublishedGuideSummaryItem,
} from '@/lib/contracts/published-guide';

export function GuideDirectory({
  guides = defaultGuides,
  existingSlugs = [],
  showSearch = true,
  initialQuery = '',
}: {
  guides: BuiltInGuide[];
  existingSlugs?: string[];
  showSearch?: boolean;
  initialQuery?: string;
}) {
  const [publishedGuides, setPublishedGuides] = useState<PublishedGuideSummaryItem[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [activeTopic, setActiveTopic] = useState<GuideTopicLabel | null>(null);
  const normalizedQuery = query.trim().toLowerCase();

  useEffect(() => {
    let active = true;
    apiFetch('/api/guides', { schema: PublishedGuideDirectorySchema })
      .then(({ items }) => {
        if (active) setPublishedGuides(items);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const matchingBuiltInGuides = filterGuideDirectory(guides, activeTopic, query);

  const seenSlugs = new Set([...guides.map((guide) => guide.href.slice(1)), ...existingSlugs]);
  const uniquePublishedGuides = (publishedGuides ?? []).filter((guide) => {
    if (seenSlugs.has(guide.slug)) return false;
    seenSlugs.add(guide.slug);
    return true;
  });
  const publishedGuidesWithTopics = uniquePublishedGuides.map((guide) => ({
    ...guide,
    topic: classifyPublishedGuide(guide),
  }));
  const matchingPublishedGuides = filterGuideDirectory(
    publishedGuidesWithTopics,
    activeTopic,
    query,
  );
  const noMatches =
    publishedGuides !== null &&
    !loadError &&
    (activeTopic !== null || normalizedQuery.length > 0) &&
    matchingBuiltInGuides.length === 0 &&
    matchingPublishedGuides.length === 0;
  const hasUncategorizedPublishedGuides = publishedGuidesWithTopics.some(
    (guide) => guide.topic === OTHER_GUIDE_TOPIC,
  );

  return (
    <>
      {showSearch ? (
        <div className="bh-guide-search">
          <label htmlFor="guide-search-input">Search troubleshooting guides</label>
          <div className="bh-guide-search-control">
            <Search aria-hidden="true" className="bh-guide-search-icon" />
            <input
              id="guide-search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              autoComplete="off"
              aria-describedby="guide-search-hint"
            />
            {query.length > 0 ? (
              <button type="button" onClick={() => setQuery('')}>
                Clear
              </button>
            ) : null}
          </div>
          <p id="guide-search-hint">Search by device, issue, title, or topic.</p>
        </div>
      ) : null}

      <fieldset className="bh-guide-filter">
        <legend>Filter by topic</legend>
        <div className="bh-guide-topics">
          <button
            type="button"
            aria-pressed={activeTopic === null}
            onClick={() => setActiveTopic(null)}
          >
            All topics
          </button>
          {GUIDE_TOPICS.map((topic) => (
            <button
              type="button"
              key={topic}
              aria-pressed={activeTopic === topic}
              onClick={() => setActiveTopic(topic)}
            >
              {topic}
            </button>
          ))}
          {hasUncategorizedPublishedGuides ? (
            <button
              type="button"
              aria-pressed={activeTopic === OTHER_GUIDE_TOPIC}
              onClick={() => setActiveTopic(OTHER_GUIDE_TOPIC)}
            >
              {OTHER_GUIDE_TOPIC}
            </button>
          ) : null}
        </div>
      </fieldset>

      {loadError ? <p role="alert">Published guides could not be loaded.</p> : null}

      {noMatches ? (
        <output className="bh-guide-no-results" aria-live="polite">
          No troubleshooting guides match these filters. Try another search, choose a different
          topic, or clear your search and select “All topics”.
        </output>
      ) : null}

      {(normalizedQuery.length > 0 || activeTopic !== null) &&
      publishedGuides === null &&
      matchingBuiltInGuides.length === 0 &&
      !loadError ? (
        <output className="bh-guide-search-status" aria-live="polite">
          Checking published guides…
        </output>
      ) : null}

      {matchingBuiltInGuides.length > 0 ? (
        <div className="bh-guide-directory-grid">
          {matchingBuiltInGuides.map((guide) => (
            <article className="bh-guide-directory-card" key={guide.href}>
              <p className="bh-guide-card-topic">
                <span>{guide.number}</span> {guide.topic}
              </p>
              <h3>
                <Link href={guide.href}>{guide.title}</Link>
              </h3>
              <p className="bh-guide-card-description">{guide.description}</p>
              <GuidePurchaseOptions slug={guide.href.slice(1)} detailHref={guide.href} compact />
            </article>
          ))}
        </div>
      ) : null}

      {matchingPublishedGuides.length > 0 ? (
        <section className="bh-guide-more" aria-labelledby="more-guides-heading">
          <div className="bh-wifi-section-heading">
            <p className="bh-wifi-kicker">Recently published</p>
            <h2 id="more-guides-heading">More troubleshooting guides</h2>
          </div>
          <div className="bh-guide-directory-grid">
            {matchingPublishedGuides.map((guide) => (
              <article className="bh-guide-directory-card" key={guide.slug}>
                <p className="bh-guide-card-topic">{guide.topic}</p>
                <h3>
                  <Link href={`/${guide.slug}`}>{guide.title}</Link>
                </h3>
                <p className="bh-guide-card-description">{guide.description}</p>
                <p className="bh-guide-card-audience">{guide.audience}</p>
                <GuidePurchaseOptions slug={guide.slug} detailHref={'/' + guide.slug} compact />
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
