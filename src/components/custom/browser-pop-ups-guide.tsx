// @polsia:user-owned
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { StepChecklist } from '@/components/custom/step-checklist';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api-client';
import { browserPopUpsChecklist } from '@/lib/business/browser-pop-ups-guide';
import { guideRequestHref } from '@/lib/business/guide-request-context';
import { type PublishedGuide, PublishedGuideItem } from '@/lib/contracts/published-guide';

type GuideBlock =
  | { kind: 'heading'; level: 2 | 3; text: string; id: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'callout'; text: string };

function headingId(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function parseGuideBody(body: string): GuideBlock[] {
  const lines = body.split('\n');
  const blocks: GuideBlock[] = [];
  const headingOccurrences = new Map<string, number>();
  let cursor = 0;

  while (cursor < lines.length) {
    const line = lines[cursor]?.trim() ?? '';
    if (!line) {
      cursor += 1;
      continue;
    }

    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    if (heading) {
      const text = heading[2]?.trim() ?? '';
      const baseId = headingId(text);
      const occurrence = headingOccurrences.get(baseId) ?? 0;
      headingOccurrences.set(baseId, occurrence + 1);
      blocks.push({
        kind: 'heading',
        level: heading[1]?.length === 2 ? 2 : 3,
        text,
        id: occurrence === 0 ? baseId : `${baseId}-${occurrence + 1}`,
      });
      cursor += 1;
      continue;
    }

    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (cursor < lines.length && (lines[cursor]?.trim() ?? '').startsWith('> ')) {
        quoteLines.push((lines[cursor]?.trim() ?? '').slice(2));
        cursor += 1;
      }
      blocks.push({ kind: 'callout', text: quoteLines.join(' ') });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (cursor < lines.length && /^[-*]\s+/.test(lines[cursor]?.trim() ?? '')) {
        items.push((lines[cursor]?.trim() ?? '').replace(/^[-*]\s+/, ''));
        cursor += 1;
      }
      blocks.push({ kind: 'list', items });
      continue;
    }

    const paragraphLines = [line];
    cursor += 1;
    while (cursor < lines.length) {
      const nextLine = lines[cursor]?.trim() ?? '';
      if (
        !nextLine ||
        /^(#{2,3})\s+/.test(nextLine) ||
        nextLine.startsWith('> ') ||
        /^[-*]\s+/.test(nextLine)
      ) {
        break;
      }
      paragraphLines.push(nextLine);
      cursor += 1;
    }
    blocks.push({ kind: 'paragraph', text: paragraphLines.join(' ') });
  }

  return blocks;
}

function GuideContents({ blocks }: { blocks: GuideBlock[] }) {
  const headings = blocks.filter(
    (block): block is Extract<GuideBlock, { kind: 'heading' }> => block.kind === 'heading',
  );

  return (
    <nav className="bh-browser-guide-toc" aria-label="On this page">
      <p>On this page</p>
      <ul>
        <li>
          <a href="#safe-checklist">Interactive checklist</a>
        </li>
        {headings.map((heading) => (
          <li
            className={heading.level === 3 ? 'bh-browser-guide-subitem' : undefined}
            key={heading.id}
          >
            <a href={`#${heading.id}`}>{heading.text}</a>
          </li>
        ))}
        <li>
          <a href="#official-help">Official help</a>
        </li>
      </ul>
    </nav>
  );
}

function GuideArticle({ guide, publicOrigin }: { guide: PublishedGuide; publicOrigin: string }) {
  const blocks = parseGuideBody(guide.body);
  const supportRequestHref = guideRequestHref(
    guide.title,
    new URL('/browser-pop-ups', publicOrigin).href,
  );

  return (
    <main className="bh-wifi-guide bh-browser-guide">
      <header className="bh-browser-guide-header">
        <p className="bh-wifi-eyebrow">ByteHarbor field guide · U.S. homes and small businesses</p>
        <h1>{guide.title}</h1>
        <p className="bh-wifi-lede">{guide.description}</p>
        <p className="bh-browser-guide-audience">{guide.audience}</p>
      </header>

      <section
        className="bh-browser-guide-checklist"
        id="safe-checklist"
        aria-labelledby="safe-checklist-title"
      >
        <header className="bh-browser-guide-checklist-header">
          <p className="bh-wifi-kicker">A page-local checklist</p>
          <h2 id="safe-checklist-title">Work through the safer checks</h2>
          <p>Mark any step independently. The sequence is guidance, not a gate.</p>
        </header>
        <StepChecklist checks={browserPopUpsChecklist} />
      </section>

      <div className="bh-browser-guide-layout">
        <GuideContents blocks={blocks} />
        <article className="bh-browser-guide-article">
          {blocks.map((block) => {
            if (block.kind === 'heading') {
              return block.level === 2 ? (
                <h2 id={block.id} key={block.id}>
                  {block.text}
                </h2>
              ) : (
                <h3 id={block.id} key={block.id}>
                  {block.text}
                </h3>
              );
            }
            if (block.kind === 'paragraph') {
              return <p key={block.text.slice(0, 72)}>{block.text}</p>;
            }
            if (block.kind === 'list') {
              return (
                <ul key={block.items[0] ?? 'empty-list'}>
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              );
            }
            return (
              <aside className="bh-browser-guide-callout" key={block.text}>
                {block.text}
              </aside>
            );
          })}

          <section
            className="bh-browser-guide-sources"
            id="official-help"
            aria-labelledby="official-help-title"
          >
            <h2 id="official-help-title">Official help</h2>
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
        </article>
      </div>

      <section className="bh-browser-guide-help" aria-labelledby="browser-guide-help-title">
        <div>
          <p className="bh-wifi-kicker">A safer next step</p>
          <h2 id="browser-guide-help-title">Still seeing suspicious browser behavior?</h2>
          <p>Share what you are seeing with ByteHarbor through the expert-help request form.</p>
        </div>
        <Button asChild size="lg" className="bh-wifi-primary-cta">
          <Link href={supportRequestHref}>Request expert help</Link>
        </Button>
      </section>
    </main>
  );
}

export function BrowserPopUpsGuide({ publicOrigin }: { publicOrigin: string }) {
  const [guide, setGuide] = useState<PublishedGuide | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');

  useEffect(() => {
    let active = true;
    apiFetch('/api/guides/browser-pop-ups', { schema: PublishedGuideItem })
      .then((result) => {
        if (!active) return;
        setGuide(result);
        setLoadState('ready');
      })
      .catch((error: unknown) => {
        if (!active) return;
        const status =
          error instanceof Error &&
          typeof error.cause === 'object' &&
          error.cause !== null &&
          'status' in error.cause
            ? error.cause.status
            : null;
        setLoadState(status === 404 ? 'missing' : 'error');
      });
    return () => {
      active = false;
    };
  }, []);

  if (guide) return <GuideArticle guide={guide} publicOrigin={publicOrigin} />;

  return (
    <main className="bh-wifi-guide bh-browser-guide">
      <section
        className="bh-browser-guide-state"
        aria-live="polite"
        role={loadState === 'error' ? 'alert' : undefined}
      >
        {loadState === 'loading' ? 'Loading the browser safety guide…' : null}
        {loadState === 'missing' ? 'This guide is not available right now.' : null}
        {loadState === 'error'
          ? 'The guide could not be loaded. Please refresh the page to try again.'
          : null}
      </section>
    </main>
  );
}
