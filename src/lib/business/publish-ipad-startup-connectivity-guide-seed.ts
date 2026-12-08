// @polsia:user-owned
import 'server-only';
import { GuideDraftCreate, GuideDraftItem } from '@/lib/contracts/guide-draft';
import { PublishedGuideUpsert } from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';
import {
  ipadStartupConnectivityGuide,
  ipadStartupConnectivityGuideDraftId,
} from './ipad-startup-connectivity-guide';

export async function publishIpadStartupConnectivityGuideSeed(): Promise<void> {
  const draftInput = GuideDraftCreate.parse({
    title: ipadStartupConnectivityGuide.title,
    body: ipadStartupConnectivityGuide.body,
  });
  const publication = PublishedGuideUpsert.parse(ipadStartupConnectivityGuide);

  await prisma.$transaction(async (transaction) => {
    const existingPublication = await transaction.publishedGuide.findUnique({
      where: { slug: publication.slug },
    });
    if (existingPublication) return;

    await transaction.guideDraft.upsert({
      where: { id: ipadStartupConnectivityGuideDraftId },
      create: {
        id: ipadStartupConnectivityGuideDraftId,
        ...draftInput,
        status: 'draft',
      },
      update: {},
    });

    const storedDraftRow = await transaction.guideDraft.findUnique({
      where: { id: ipadStartupConnectivityGuideDraftId },
    });
    if (!storedDraftRow || storedDraftRow.status !== 'draft') {
      throw new Error('iPad startup guide draft read-back failed; publication was skipped.');
    }

    const storedDraft = GuideDraftItem.parse({
      ...storedDraftRow,
      createdAt: storedDraftRow.createdAt.toISOString(),
    });
    if (
      storedDraft.title !== ipadStartupConnectivityGuide.title ||
      storedDraft.body !== ipadStartupConnectivityGuide.body
    ) {
      return;
    }

    await transaction.publishedGuide.upsert({
      where: { slug: publication.slug },
      create: {
        ...publication,
        title: storedDraft.title,
        body: storedDraft.body,
        isPublished: true,
      },
      update: {},
    });

    const publishedRow = await transaction.publishedGuide.findUnique({
      where: { slug: publication.slug },
    });
    if (!publishedRow?.isPublished) {
      throw new Error('iPad startup guide publish read-back failed.');
    }
    PublishedGuideUpsert.parse(publishedRow);
  });
}
