// @polsia:user-owned
import 'server-only';
import { GuideDraftCreate, GuideDraftItem } from '@/lib/contracts/guide-draft';
import { PublishedGuideUpsert } from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';
import {
  macbookKeyboardTrackpadGuide,
  macbookKeyboardTrackpadGuideDraftId,
} from './macbook-keyboard-trackpad-guide';

function assertStoredContent(
  title: string,
  body: string,
  description: string,
  audience: string,
  sources: unknown,
): void {
  const parsedSources = PublishedGuideUpsert.shape.sources.safeParse(sources);
  if (
    title !== macbookKeyboardTrackpadGuide.title ||
    body !== macbookKeyboardTrackpadGuide.body ||
    description !== macbookKeyboardTrackpadGuide.description ||
    audience !== macbookKeyboardTrackpadGuide.audience ||
    !parsedSources.success ||
    JSON.stringify(parsedSources.data) !== JSON.stringify(macbookKeyboardTrackpadGuide.sources)
  ) {
    throw new Error(
      'MacBook keyboard and trackpad guide read-back did not match its saved content.',
    );
  }
}

export async function publishMacbookKeyboardTrackpadGuideSeed(): Promise<void> {
  const draftInput = GuideDraftCreate.parse({
    title: macbookKeyboardTrackpadGuide.title,
    body: macbookKeyboardTrackpadGuide.body,
  });

  await prisma.$transaction(async (transaction) => {
    await transaction.guideDraft.upsert({
      where: { id: macbookKeyboardTrackpadGuideDraftId },
      create: { id: macbookKeyboardTrackpadGuideDraftId, ...draftInput, status: 'draft' },
      update: {},
    });

    const draftRow = await transaction.guideDraft.findUnique({
      where: { id: macbookKeyboardTrackpadGuideDraftId },
    });
    if (!draftRow || draftRow.status !== 'draft') {
      throw new Error('MacBook keyboard and trackpad guide draft read-back failed.');
    }
    const draft = GuideDraftItem.parse({
      ...draftRow,
      createdAt: draftRow.createdAt.toISOString(),
    });
    if (
      draft.title !== macbookKeyboardTrackpadGuide.title ||
      draft.body !== macbookKeyboardTrackpadGuide.body
    ) {
      throw new Error('MacBook keyboard and trackpad guide draft did not match its saved content.');
    }

    const publication = PublishedGuideUpsert.parse({
      ...macbookKeyboardTrackpadGuide,
      title: draft.title,
      body: draft.body,
    });
    const existing = await transaction.publishedGuide.findUnique({
      where: { slug: publication.slug },
    });
    if (existing) return;

    await transaction.publishedGuide.upsert({
      where: { slug: publication.slug },
      create: { ...publication, isPublished: false },
      update: {},
    });

    const stagedRow = await transaction.publishedGuide.findUnique({
      where: { slug: publication.slug },
    });
    if (!stagedRow || stagedRow.isPublished) {
      throw new Error('MacBook keyboard and trackpad guide staging read-back failed.');
    }
    const staged = PublishedGuideUpsert.parse(stagedRow);
    assertStoredContent(
      staged.title,
      staged.body,
      staged.description,
      staged.audience,
      staged.sources,
    );

    await transaction.publishedGuide.upsert({
      where: { slug: publication.slug },
      create: { ...staged, isPublished: true },
      update: { ...staged, isPublished: true },
    });

    const publishedRow = await transaction.publishedGuide.findUnique({
      where: { slug: publication.slug },
    });
    if (!publishedRow?.isPublished) {
      throw new Error('MacBook keyboard and trackpad guide publish read-back failed.');
    }
    const published = PublishedGuideUpsert.parse(publishedRow);
    assertStoredContent(
      published.title,
      published.body,
      published.description,
      published.audience,
      published.sources,
    );
  });
}
