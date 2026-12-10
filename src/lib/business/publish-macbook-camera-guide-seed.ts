// @polsia:user-owned
import 'server-only';
import { GuideDraftCreate, GuideDraftItem } from '@/lib/contracts/guide-draft';
import { PublishedGuideUpsert } from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';
import { macbookCameraGuide, macbookCameraGuideDraftId } from './macbook-camera-guide';

function assertStoredContent(
  title: string,
  body: string,
  description: string,
  audience: string,
  sources: unknown,
): void {
  const parsedSources = PublishedGuideUpsert.shape.sources.safeParse(sources);
  if (
    title !== macbookCameraGuide.title ||
    body !== macbookCameraGuide.body ||
    description !== macbookCameraGuide.description ||
    audience !== macbookCameraGuide.audience ||
    !parsedSources.success ||
    JSON.stringify(parsedSources.data) !== JSON.stringify(macbookCameraGuide.sources)
  ) {
    throw new Error('MacBook camera guide read-back is incomplete or does not match its source.');
  }
}

export async function publishMacbookCameraGuideSeed(): Promise<void> {
  const draftInput = GuideDraftCreate.parse({
    title: macbookCameraGuide.title,
    body: macbookCameraGuide.body,
  });

  await prisma.$transaction(async (transaction) => {
    await transaction.guideDraft.upsert({
      where: { id: macbookCameraGuideDraftId },
      create: { id: macbookCameraGuideDraftId, ...draftInput, status: 'draft' },
      update: {},
    });

    const storedDraftRow = await transaction.guideDraft.findUnique({
      where: { id: macbookCameraGuideDraftId },
    });
    if (!storedDraftRow || storedDraftRow.status !== 'draft') {
      throw new Error('MacBook camera guide draft read-back failed; publication was skipped.');
    }
    const storedDraft = GuideDraftItem.parse({
      ...storedDraftRow,
      createdAt: storedDraftRow.createdAt.toISOString(),
    });
    if (
      storedDraft.title !== macbookCameraGuide.title ||
      storedDraft.body !== macbookCameraGuide.body
    ) {
      throw new Error(
        'MacBook camera guide draft read-back is incomplete; publication was skipped.',
      );
    }

    const existing = await transaction.publishedGuide.findUnique({
      where: { slug: macbookCameraGuide.slug },
    });
    if (existing) return;

    const publication = PublishedGuideUpsert.parse({
      ...macbookCameraGuide,
      title: storedDraft.title,
      body: storedDraft.body,
    });
    await transaction.publishedGuide.upsert({
      where: { slug: publication.slug },
      create: { ...publication, isPublished: false },
      update: {},
    });

    const storedPublication = await transaction.publishedGuide.findUnique({
      where: { slug: publication.slug },
    });
    if (!storedPublication || storedPublication.isPublished) {
      throw new Error('MacBook camera guide publication staging read-back failed.');
    }
    const verifiedPublication = PublishedGuideUpsert.parse(storedPublication);
    assertStoredContent(
      verifiedPublication.title,
      verifiedPublication.body,
      verifiedPublication.description,
      verifiedPublication.audience,
      verifiedPublication.sources,
    );

    await transaction.publishedGuide.upsert({
      where: { slug: verifiedPublication.slug },
      create: { ...verifiedPublication, isPublished: true },
      update: { ...verifiedPublication, isPublished: true },
    });

    const publishedReadBack = await transaction.publishedGuide.findUnique({
      where: { slug: publication.slug },
    });
    if (!publishedReadBack?.isPublished) {
      throw new Error('MacBook camera guide publish read-back failed.');
    }
    const verifiedPublished = PublishedGuideUpsert.parse(publishedReadBack);
    assertStoredContent(
      verifiedPublished.title,
      verifiedPublished.body,
      verifiedPublished.description,
      verifiedPublished.audience,
      verifiedPublished.sources,
    );
  });
}
