// @polsia:user-owned
'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useState } from 'react';
import { GuideFeedbackPrompt } from '@/components/custom/guide-feedback-prompt';
import { GuidePurchaseOptions } from '@/components/custom/guide-purchase-options';
import { StepChecklist } from '@/components/custom/step-checklist';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api-client';
import { guideRequestHref } from '@/lib/business/guide-request-context';
import { GuideContentResponse, type GuidePurchaseContent } from '@/lib/contracts/guide-purchase';
import { PublicGuideMetadata } from '@/lib/contracts/published-guide';

type LoadState = 'loading' | 'ready' | 'missing' | 'error';
type GuideReaderData = GuidePurchaseContent & {
  isPreview?: boolean;
  lockedLineCount?: number;
};
type PublicGuideArticleMetadata = Pick<GuidePurchaseContent, 'title' | 'description'>;

type GuideHeading = {
  id: string;
  level: 2 | 3;
  title: string;
};

function makeHeadingId(title: string, counts: Map<string, number>): string {
  const base =
    title
      .normalize('NFKD')
      .toLowerCase()
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section';
  const count = counts.get(base) ?? 0;
  counts.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

function getGuideHeadings(body: string): GuideHeading[] {
  const counts = new Map<string, number>();
  const headings: GuideHeading[] = [];
  for (const line of body.replace(/\r\n?/g, '\n').split('\n')) {
    const current = line.trim();
    if (!/^#{2,3}\s+/.test(current)) continue;
    const level: 2 | 3 = current.startsWith('### ') ? 3 : 2;
    const title = current.replace(/^#{2,3}\s+/, '');
    headings.push({ id: makeHeadingId(title, counts), level, title });
  }
  return headings;
}

function GuideArticleJsonLd({
  title,
  description,
  url,
}: {
  title: string;
  description: string;
  url: string;
}) {
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    url,
  })
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  return <script type="application/ld+json">{jsonLd}</script>;
}

function renderInlineLinks(text: string): ReactNode[] {
  const linkPattern = /\[([^\]]+)\]\((https:\/\/[^\s)]+|\/[a-z0-9/_-]+)\)/gi;
  const parts: ReactNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(linkPattern)) {
    const fullMatch = match[0];
    const label = match[1];
    const href = match[2];
    const offset = match.index;

    if (label === undefined || href === undefined || offset === undefined) continue;
    if (offset > cursor) parts.push(text.slice(cursor, offset));

    let isHttps = false;
    try {
      isHttps = new URL(href).protocol === 'https:';
    } catch {
      isHttps = false;
    }
    parts.push(
      href.startsWith('/') && !href.startsWith('//') ? (
        <Link href={href} key={`${label}:${href}`}>
          {label}
        </Link>
      ) : isHttps ? (
        <a href={href} key={`${label}:${href}`} rel="noreferrer" target="_blank">
          {label}
        </a>
      ) : (
        fullMatch
      ),
    );
    cursor = offset + fullMatch.length;
  }

  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

function GuideBody({ body }: { body: string }) {
  const lines = body.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  const headingCounts = new Map<string, number>();
  let line = 0;

  while (line < lines.length) {
    const current = lines[line]?.trim() ?? '';
    if (!current) {
      line += 1;
      continue;
    }

    if (/^##\s+/.test(current) || /^###\s+/.test(current)) {
      const isSubheading = current.startsWith('### ');
      const heading = current.replace(/^#{2,3}\s+/, '');
      const headingId = makeHeadingId(heading, headingCounts);
      blocks.push(
        isSubheading ? (
          <h3 id={headingId} key={headingId}>
            {heading}
          </h3>
        ) : (
          <h2 id={headingId} key={headingId}>
            {heading}
          </h2>
        ),
      );
      line += 1;
      continue;
    }

    if (current.startsWith('> ')) {
      const quote: string[] = [];
      while (line < lines.length && (lines[line]?.trim() ?? '').startsWith('> ')) {
        quote.push((lines[line]?.trim() ?? '').slice(2));
        line += 1;
      }
      const quoteText = quote.join(' ');
      blocks.push(
        <aside className="bh-browser-guide-callout" key={`quote:${quoteText}`}>
          {renderInlineLinks(quoteText)}
        </aside>,
      );
      continue;
    }

    const isUnorderedList = current.startsWith('- ');
    const orderedListStart = current.match(/^(\d+)\.\s+/);
    if (isUnorderedList || orderedListStart) {
      const items: string[] = [];
      if (isUnorderedList) {
        while (line < lines.length && (lines[line]?.trim() ?? '').startsWith('- ')) {
          items.push((lines[line]?.trim() ?? '').slice(2));
          line += 1;
        }
        blocks.push(
          <ul key={`list:${items.join('|')}`}>
            {items.map((item) => (
              <li key={item}>{renderInlineLinks(item)}</li>
            ))}
          </ul>,
        );
      } else {
        while (line < lines.length) {
          const currentItem = lines[line]?.trim() ?? '';
          const itemPrefix = currentItem.match(/^\d+\.\s+/);
          if (!itemPrefix) break;
          items.push(currentItem.slice(itemPrefix[0].length));
          line += 1;
        }
        blocks.push(
          <ol start={Number(orderedListStart?.[1] ?? '1')} key={`ordered-list:${items.join('|')}`}>
            {items.map((item) => (
              <li key={item}>{renderInlineLinks(item)}</li>
            ))}
          </ol>,
        );
      }
      continue;
    }

    const paragraph = [current];
    line += 1;
    while (line < lines.length) {
      const next = lines[line]?.trim() ?? '';
      if (
        !next ||
        next.startsWith('> ') ||
        next.startsWith('- ') ||
        /^\d+\.\s+/.test(next) ||
        /^#{2,3}\s+/.test(next)
      ) {
        break;
      }
      paragraph.push(next);
      line += 1;
    }
    const paragraphText = paragraph.join(' ');
    blocks.push(<p key={`p:${paragraphText}`}>{renderInlineLinks(paragraphText)}</p>);
  }

  return <>{blocks}</>;
}

export function GuideReader({
  guide,
  publicOrigin,
  checkoutCancelled = false,
  showFeedback = false,
}: {
  guide: GuideReaderData;
  publicOrigin: string;
  checkoutCancelled?: boolean;
  showFeedback?: boolean;
}) {
  const isPreview = guide.isPreview === true;
  const isComputerPowerStartupGuide = guide.slug === 'computer-wont-turn-on-or-start';
  const isExternalMonitorGuide = guide.slug === 'external-monitor-not-detected';
  const isRouterFirmwareGuide = guide.slug === 'router-firmware-help';
  const isVideoCallAudioGuide = guide.slug === 'video-call-audio-troubleshooting';
  const showChecklist = Boolean(guide.checklist) && (!isPreview || guide.slug === 'wifi-help');
  const headings = getGuideHeadings(guide.body);
  const helpHeading = isRouterFirmwareGuide
    ? 'Need help with router firmware or recovery?'
    : isExternalMonitorGuide
      ? 'Need help with external-monitor detection?'
      : isVideoCallAudioGuide
        ? 'Get help with your call audio.'
        : 'Need help with these troubleshooting steps?';
  const helpDescription = isRouterFirmwareGuide
    ? 'Request ByteHarbor consulting help if the exact-model firmware checks have not resolved the issue.'
    : isExternalMonitorGuide
      ? 'Request ByteHarbor support if these safe monitor checks have not resolved the issue.'
      : 'Request support from ByteHarbor if these safe checks have not resolved the issue.';
  const helpAction = 'Request IT consulting';
  const supportRequestHref = guideRequestHref(
    guide.title,
    new URL(`/${guide.slug}`, publicOrigin).href,
  );

  return (
    <>
      <header className="bh-browser-guide-header">
        <p className="bh-wifi-eyebrow">ByteHarbor field guide</p>
        <h1>{guide.title}</h1>
        <p className="bh-wifi-lede">{guide.description}</p>
        <p className="bh-browser-guide-audience">{guide.audience}</p>
      </header>
      <div className="bh-browser-guide-layout">
        {headings.length > 0 ? (
          <nav className="bh-browser-guide-toc" aria-label="On this page">
            <p>On this page</p>
            <ul>
              {showChecklist ? (
                <li>
                  <a href="#guide-checklist">Interactive checklist</a>
                </li>
              ) : null}
              {headings.map((heading) => (
                <li key={heading.id}>
                  <a
                    className={heading.level === 3 ? 'bh-browser-guide-subitem' : undefined}
                    href={`#${heading.id}`}
                  >
                    {heading.title}
                  </a>
                </li>
              ))}
              {guide.sources.length > 0 ? (
                <li>
                  <a href="#guide-sources-title">Sources</a>
                </li>
              ) : null}
            </ul>
          </nav>
        ) : null}
        <article className="bh-browser-guide-article">
          {showChecklist && guide.checklist ? (
            <section
              className="bh-browser-guide-checklist"
              id="guide-checklist"
              aria-labelledby="guide-checklist-title"
            >
              <header className="bh-browser-guide-checklist-header">
                <p className="bh-wifi-kicker">A page-local checklist</p>
                <h2 id="guide-checklist-title">Work through the safer checks</h2>
                <p>Mark any step independently. The sequence is guidance, not a gate.</p>
              </header>
              {isComputerPowerStartupGuide ? (
                <aside className="bh-browser-guide-callout" aria-label="Safety stop">
                  Safety stop: If you notice smoke, sparks, a burning smell, liquid, unusual heat,
                  battery swelling, or a visibly damaged power cable, stop using and charging the
                  computer and do not continue these checks. Do not open or disassemble it or
                  attempt an internal repair. Seek qualified help through the computer’s
                  manufacturer or an authorized repair provider.
                </aside>
              ) : null}
              <StepChecklist
                key={guide.slug}
                checks={guide.checklist}
                storageScope={guide.slug === 'wifi-help' ? guide.slug : undefined}
              />
            </section>
          ) : null}
          {isPreview &&
          !/smoke|sparks?|swoll|unusual heat|burning smell|damaged/i.test(guide.body) ? (
            <aside className="bh-browser-guide-callout" aria-label="Safety stop">
              Stop if you encounter smoke, sparks, liquid, unusual heat, a damaged part, or an
              instruction that requires force. Do not open equipment or continue an unsafe step;
              check the exact model's official instructions or contact qualified service.
            </aside>
          ) : null}
          <GuideBody body={guide.body} />
          {guide.sources.length > 0 ? (
            <section className="bh-browser-guide-sources" aria-labelledby="guide-sources-title">
              <h2 id="guide-sources-title">Sources</h2>
              <ul>
                {guide.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {isPreview ? (
            <section
              className="bh-guide-locked-preview"
              aria-labelledby="guide-preview-paywall-title"
            >
              <div
                className="bh-guide-locked-lines"
                aria-hidden="true"
                style={{
                  minHeight: `${Math.max(16, guide.lockedLineCount ?? 16) * 1.2}rem`,
                }}
              />
              <div className="bh-guide-paywall bh-guide-preview-paywall">
                <p className="bh-wifi-kicker">Paid guide preview</p>
                <h2 id="guide-preview-paywall-title">Want to keep going?</h2>
                <p>Pick one option below to continue viewing.</p>
                {checkoutCancelled ? (
                  <output className="bh-guide-cancelled">
                    Checkout was canceled. No access was granted. Choose an option below to try
                    again.
                  </output>
                ) : null}
                <GuidePurchaseOptions slug={guide.slug} detailHref={`/${guide.slug}`} preview />
              </div>
            </section>
          ) : null}
          {showFeedback ? <GuideFeedbackPrompt guideSlug={guide.slug} /> : null}
        </article>
      </div>
      <section className="bh-browser-guide-help" aria-labelledby="guide-help-title">
        <div>
          <p className="bh-wifi-kicker">Need a hand?</p>
          <h2 id="guide-help-title">{helpHeading}</h2>
          <p>{helpDescription}</p>
        </div>
        <div className="flex flex-col items-start gap-4">
          <Button asChild size="lg" className="bh-wifi-primary-cta">
            <Link href={supportRequestHref}>{helpAction}</Link>
          </Button>
          <Link className="text-sm text-white underline underline-offset-4" href="/guides">
            Browse all troubleshooting guides
          </Link>
        </div>
      </section>
    </>
  );
}

export function PublishedGuidePage({
  slug,
  publicOrigin,
  title: suppliedTitle,
  description: suppliedDescription,
  audience: suppliedAudience,
}: {
  slug: string;
  publicOrigin: string;
  title?: string;
  description?: string;
  audience?: string;
}) {
  const [guide, setGuide] = useState<GuideReaderData | null>(null);
  const [publicArticleMetadata, setPublicArticleMetadata] =
    useState<PublicGuideArticleMetadata | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [isCancelled, setIsCancelled] = useState(false);

  useEffect(() => {
    setIsCancelled(new URLSearchParams(window.location.search).get('checkout') === 'cancelled');
  }, []);

  useEffect(() => {
    let active = true;
    setLoadState('loading');
    setGuide(null);
    setPublicArticleMetadata(null);
    let articleMetadata: PublicGuideArticleMetadata | null = null;

    async function loadGuide() {
      try {
        const content = await apiFetch(`/api/guides/${encodeURIComponent(slug)}`, {
          schema: GuideContentResponse,
        });
        if (!active) return;
        setGuide(
          articleMetadata
            ? { ...content, title: articleMetadata.title, description: articleMetadata.description }
            : content,
        );
        setLoadState('ready');
      } catch (error: unknown) {
        if (!active) return;
        const cause = error instanceof Error ? error.cause : null;
        const code =
          typeof cause === 'object' && cause !== null && 'error' in cause ? cause.error : null;
        if (code === 'not_found') setLoadState('missing');
        else setLoadState('error');
      }
    }

    async function loadPublicArticleMetadata() {
      try {
        const metadata = await apiFetch(`/api/guides/${encodeURIComponent(slug)}/metadata`, {
          schema: PublicGuideMetadata,
        });
        if (!active) return;
        articleMetadata = metadata;
        setPublicArticleMetadata(metadata);
        setGuide((current) =>
          current
            ? { ...current, title: metadata.title, description: metadata.description }
            : current,
        );
      } catch {
        // Fail closed: unavailable public metadata means no Article markup is emitted.
      }
    }

    void loadGuide();
    void loadPublicArticleMetadata();
    return () => {
      active = false;
    };
  }, [slug]);

  if (guide) {
    return (
      <main className="bh-wifi-guide bh-browser-guide">
        {publicArticleMetadata ? (
          <GuideArticleJsonLd
            title={publicArticleMetadata.title}
            description={publicArticleMetadata.description}
            url={new URL(`/${encodeURIComponent(slug)}`, publicOrigin).href}
          />
        ) : null}
        {!guide.isPreview ? <GuidePurchaseOptions slug={slug} detailHref={`/${slug}`} /> : null}
        <GuideReader
          guide={guide}
          publicOrigin={publicOrigin}
          checkoutCancelled={isCancelled}
          showFeedback
        />
      </main>
    );
  }

  return (
    <main className="bh-wifi-guide bh-browser-guide">
      <section
        className="bh-browser-guide-state"
        aria-live={loadState === 'error' || loadState === 'missing' ? 'assertive' : 'polite'}
      >
        {loadState === 'loading' ? (
          <>
            <p>Loading guide preview…</p>
            {suppliedTitle && suppliedDescription && suppliedAudience ? (
              <>
                <h1>{suppliedTitle}</h1>
                <p>{suppliedDescription}</p>
                <GuidePurchaseOptions slug={slug} detailHref={`/${slug}`} />
              </>
            ) : null}
          </>
        ) : null}
        {loadState === 'missing' ? (
          <header className="bh-browser-guide-header">
            <p className="bh-wifi-eyebrow">ByteHarbor field guide</p>
            <h1>Guide not found</h1>
            <p className="bh-wifi-lede">This guide is not published.</p>
            <Link className="bh-wifi-text-link" href="/guides">
              Browse published guides
            </Link>
          </header>
        ) : null}
        {loadState === 'error'
          ? 'The guide could not be loaded. Please refresh the page to try again.'
          : null}
        {loadState === 'missing' ? <Link href="/guides">Browse troubleshooting guides</Link> : null}
      </section>
    </main>
  );
}
