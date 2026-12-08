// @polsia:user-owned
import 'server-only';
import { GuideDraftCreate, GuideDraftItem } from '@/lib/contracts/guide-draft';
import { PublishedGuideUpsert } from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';
import {
  macbookStartupWifiGuide,
  macbookStartupWifiGuideDraftId,
} from './macbook-startup-wifi-guide';

function assertSavedGuide(saved: {
  slug: string;
  title: string;
  description: string;
  audience: string;
  body: string;
  sources: unknown;
}): void {
  const parsed = PublishedGuideUpsert.safeParse(saved);
  if (!parsed.success || JSON.stringify(parsed.data) !== JSON.stringify(macbookStartupWifiGuide)) {
    throw new Error('MacBook startup and Wi-Fi guide read-back did not match its saved content.');
  }
}

export async function publishMacbookStartupWifiGuideSeed(): Promise<void> {
  const draftInput = GuideDraftCreate.parse({
    title: macbookStartupWifiGuide.title,
    body: macbookStartupWifiGuide.body,
  });

  await prisma.$transaction(async (transaction) => {
    await transaction.guideDraft.upsert({
      where: { id: macbookStartupWifiGuideDraftId },
      create: { id: macbookStartupWifiGuideDraftId, ...draftInput, status: 'draft' },
      update: {},
    });

    const draftRow = await transaction.guideDraft.findUnique({
      where: { id: macbookStartupWifiGuideDraftId },
    });
    if (!draftRow || draftRow.status !== 'draft') {
      throw new Error('MacBook startup and Wi-Fi guide draft read-back failed.');
    }
    const draft = GuideDraftItem.parse({
      ...draftRow,
      createdAt: draftRow.createdAt.toISOString(),
    });
    if (
      draft.title !== macbookStartupWifiGuide.title ||
      draft.body !== macbookStartupWifiGuide.body
    ) {
      throw new Error('MacBook startup and Wi-Fi guide draft did not match its source content.');
    }

    const publication = PublishedGuideUpsert.parse({
      ...macbookStartupWifiGuide,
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
      throw new Error('MacBook startup and Wi-Fi guide staging read-back failed.');
    }
    assertSavedGuide(stagedRow);

    await transaction.publishedGuide.upsert({
      where: { slug: publication.slug },
      create: { ...publication, isPublished: true },
      update: { ...publication, isPublished: true },
    });

    const publishedRow = await transaction.publishedGuide.findUnique({
      where: { slug: publication.slug },
    });
    if (!publishedRow?.isPublished) {
      throw new Error('MacBook startup and Wi-Fi guide publish read-back failed.');
    }
    assertSavedGuide(publishedRow);
  });
}
