// @polsia:user-owned
import type { GuidePurchaseContent } from '@/lib/contracts/guide-purchase';
import type { BlockDocumentSpec, DocumentBlock } from '@/lib/pdf/schema';

function plainText(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '$1 ($2)')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
}

function bodyBlocks(body: string): DocumentBlock[] {
  const lines = body.replace(/\r\n?/g, '\n').split('\n');
  const blocks: DocumentBlock[] = [];
  let cursor = 0;

  while (cursor < lines.length) {
    const current = lines[cursor]?.trim() ?? '';
    if (!current) {
      cursor += 1;
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(current);
    if (heading) {
      const hashes = heading[1] ?? '##';
      blocks.push({
        type: 'heading',
        level: hashes.length === 1 ? 1 : hashes.length === 2 ? 2 : 3,
        text: plainText(heading[2] ?? ''),
      });
      cursor += 1;
      continue;
    }

    if (current.startsWith('> ')) {
      const quote: string[] = [];
      while (cursor < lines.length && (lines[cursor]?.trim() ?? '').startsWith('> ')) {
        quote.push((lines[cursor]?.trim() ?? '').slice(2));
        cursor += 1;
      }
      blocks.push({ type: 'text', text: plainText(quote.join(' ')), spaceAfter: 8 });
      continue;
    }

    const isBullet = /^[-*]\s+/.test(current);
    const isNumbered = /^\d+\.\s+/.test(current);
    if (isBullet || isNumbered) {
      const items: string[] = [];
      const matcher = isBullet ? /^[-*]\s+/ : /^\d+\.\s+/;
      while (cursor < lines.length) {
        const itemLine = lines[cursor]?.trim() ?? '';
        if (!matcher.test(itemLine)) break;
        items.push(plainText(itemLine.replace(matcher, '')));
        cursor += 1;
      }
      blocks.push({ type: 'list', items, ordered: isNumbered, spaceAfter: 8 });
      continue;
    }

    const paragraph = [current];
    cursor += 1;
    while (cursor < lines.length) {
      const next = lines[cursor]?.trim() ?? '';
      if (
        !next ||
        /^(#{1,3})\s+/.test(next) ||
        next.startsWith('> ') ||
        /^[-*]\s+/.test(next) ||
        /^\d+\.\s+/.test(next)
      )
        break;
      paragraph.push(next);
      cursor += 1;
    }
    blocks.push({ type: 'text', text: plainText(paragraph.join(' ')), spaceAfter: 8 });
  }

  return blocks;
}

export function buildGuidePdfSpec(guide: GuidePurchaseContent): BlockDocumentSpec {
  const blocks: DocumentBlock[] = [
    { type: 'heading', level: 1, text: guide.title },
    { type: 'text', text: guide.description, spaceAfter: 8 },
    { type: 'text', text: 'Audience: ' + guide.audience, spaceAfter: 12 },
    ...bodyBlocks(guide.body),
  ];

  if (guide.sources.length > 0) {
    blocks.push({ type: 'heading', level: 2, text: 'Sources' });
    blocks.push({
      type: 'list',
      items: guide.sources.map((source) => source.label + ' — ' + source.url),
    });
  }

  return {
    metadata: { title: guide.title, author: 'ByteHarbor', subject: 'Troubleshooting guide' },
    defaultTextStyle: { fontSize: 10, lineHeight: 1.35 },
    styles: { h1: { fontSize: 22 }, h2: { fontSize: 16 }, h3: { fontSize: 13 } },
    blocks,
  };
}
