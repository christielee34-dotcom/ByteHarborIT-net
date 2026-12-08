// @polsia:user-owned
import 'server-only';
import { GuideDraftCreate, GuideDraftItem } from '@/lib/contracts/guide-draft';
import { PublishedGuideUpsert } from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';
import {
  bluetoothConnectionGuide,
  bluetoothConnectionGuideDraftId,
} from './bluetooth-connection-guide';

function assertStoredGuideContent(title: string, body: string, sources: unknown): void {
  const parsed = PublishedGuideUpsert.shape.sources.safeParse(sources);
  if (!title.trim() || !body.trim() || !parsed.success || parsed.data.length === 0) {
    throw new Error('Bluetooth guide draft read-back is incomplete; publication was skipped.');
  }
}

export async function publishBluetoothGuideSeed(): Promise<void> {
  const draftInput = GuideDraftCreate.parse({
    title: bluetoothConnectionGuide.title,
    body: bluetoothConnectionGuide.body,
  });

  await prisma.$transaction(async (transaction) => {
    await transaction.guideDraft.upsert({
      where: { id: bluetoothConnectionGuideDraftId },
      create: { id: bluetoothConnectionGuideDraftId, ...draftInput, status: 'draft' },
      update: {},
    });

    const storedDraftRow = await transaction.guideDraft.findUnique({
      where: { id: bluetoothConnectionGuideDraftId },
    });
    if (!storedDraftRow || storedDraftRow.status !== 'draft') {
      throw new Error('Bluetooth guide draft read-back failed; publication was skipped.');
    }

    const storedDraft = GuideDraftItem.parse({
      ...storedDraftRow,
      createdAt: storedDraftRow.createdAt.toISOString(),
    });
    assertStoredGuideContent(storedDraft.title, storedDraft.body, bluetoothConnectionGuide.sources);

    const existing = await transaction.publishedGuide.findUnique({
      where: { slug: bluetoothConnectionGuide.slug },
    });
    if (existing) return;

    const staging = PublishedGuideUpsert.parse({
      ...bluetoothConnectionGuide,
      title: storedDraft.title,
      body: storedDraft.body,
    });
    await transaction.publishedGuide.upsert({
      where: { slug: staging.slug },
      create: { ...staging, isPublished: false },
      update: {},
    });

    const storedPublication = await transaction.publishedGuide.findUnique({
      where: { slug: staging.slug },
    });
    if (!storedPublication) {
      throw new Error('Bluetooth guide publication read-back failed; publication was skipped.');
    }

    const verifiedPublication = PublishedGuideUpsert.parse(storedPublication);
    assertStoredGuideContent(
      verifiedPublication.title,
      verifiedPublication.body,
      verifiedPublication.sources,
    );
    if (
      verifiedPublication.title !== storedDraft.title ||
      verifiedPublication.body !== storedDraft.body ||
      verifiedPublication.slug !== bluetoothConnectionGuide.slug
    ) {
      throw new Error('Bluetooth guide draft and publication read-back do not match.');
    }

    await transaction.publishedGuide.upsert({
      where: { slug: verifiedPublication.slug },
      create: { ...verifiedPublication, isPublished: true },
      update: { ...verifiedPublication, isPublished: true },
    });
  });
}
