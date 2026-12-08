// @polsia:user-owned
import 'server-only';
import { GuideDraftCreate, GuideDraftItem } from '@/lib/contracts/guide-draft';
import { PublishedGuideUpsert } from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';
import {
  iphoneStartupConnectivityGuide,
  iphoneStartupConnectivityGuideDraftId,
} from './iphone-startup-connectivity-guide';

function assertStoredGuideContent(
  title: string,
  body: string,
  description: string,
  audience: string,
  sources: unknown,
): void {
  const parsedSources = PublishedGuideUpsert.shape.sources.safeParse(sources);
  if (
    title !== iphoneStartupConnectivityGuide.title ||
    body !== iphoneStartupConnectivityGuide.body ||
    description !== iphoneStartupConnectivityGuide.description ||
    audience !== iphoneStartupConnectivityGuide.audience ||
    !parsedSources.success ||
    JSON.stringify(parsedSources.data) !== JSON.stringify(iphoneStartupConnectivityGuide.sources)
  ) {
    throw new Error('iPhone startup guide read-back did not match its saved content.');
  }
}

export async function publishIphoneStartupConnectivityGuideSeed(): Promise<void> {
  const draftInput = GuideDraftCreate.parse({
    title: iphoneStartupConnectivityGuide.title,
    body: iphoneStartupConnectivityGuide.body,
  });

  await prisma.$transaction(async (transaction) => {
    await transaction.guideDraft.upsert({
      where: { id: iphoneStartupConnectivityGuideDraftId },
      create: {
        id: iphoneStartupConnectivityGuideDraftId,
        ...draftInput,
        status: 'draft',
      },
      update: {},
    });

    const storedDraftRow = await transaction.guideDraft.findUnique({
      where: { id: iphoneStartupConnectivityGuideDraftId },
    });
    if (!storedDraftRow || storedDraftRow.status !== 'draft') {
      throw new Error('iPhone startup guide draft read-back failed; publication was skipped.');
    }

    const storedDraft = GuideDraftItem.parse({
      ...storedDraftRow,
      createdAt: storedDraftRow.createdAt.toISOString(),
    });
    if (
      storedDraft.title !== iphoneStartupConnectivityGuide.title ||
      storedDraft.body !== iphoneStartupConnectivityGuide.body
    ) {
      throw new Error('iPhone startup guide draft did not match its saved content.');
    }

    const existing = await transaction.publishedGuide.findUnique({
      where: { slug: iphoneStartupConnectivityGuide.slug },
    });
    if (existing) return;

    const staging = PublishedGuideUpsert.parse({
      ...iphoneStartupConnectivityGuide,
      title: storedDraft.title,
      body: storedDraft.body,
    });
    await transaction.publishedGuide.upsert({
      where: { slug: staging.slug },
      create: { ...staging, isPublished: false },
      update: {},
    });

    const stagedRow = await transaction.publishedGuide.findUnique({
      where: { slug: staging.slug },
    });
    if (!stagedRow || stagedRow.isPublished) {
      throw new Error('iPhone startup guide staging read-back failed; publication was skipped.');
    }

    const staged = PublishedGuideUpsert.parse(stagedRow);
    assertStoredGuideContent(
      staged.title,
      staged.body,
      staged.description,
      staged.audience,
      staged.sources,
    );

    await transaction.publishedGuide.upsert({
      where: { slug: staged.slug },
      create: { ...staged, isPublished: true },
      update: { ...staged, isPublished: true },
    });

    const publishedRow = await transaction.publishedGuide.findUnique({
      where: { slug: staged.slug },
    });
    if (!publishedRow?.isPublished) {
      throw new Error('iPhone startup guide publish read-back failed.');
    }

    const published = PublishedGuideUpsert.parse(publishedRow);
    assertStoredGuideContent(
      published.title,
      published.body,
      published.description,
      published.audience,
      published.sources,
    );
  });
}
