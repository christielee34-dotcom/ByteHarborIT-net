import { beforeEach, describe, expect, it, vi } from 'vitest';

type SeedDraft = {
  id: string;
  title: string;
  body: string;
  status: 'draft';
};

type DraftUpsertArgs = {
  where: { id: string };
  create: SeedDraft;
  update: Record<string, never>;
};

type UnpublishArgs = {
  where: { slug: string };
  create: typeof routerFirmwareGuide & { isPublished: false };
  update: { isPublished: false };
};

const mocks = vi.hoisted(() => ({
  drafts: new Map<string, SeedDraft>(),
  publications: new Map<string, { isPublished: boolean; sources: typeof routerFirmwareGuide.sources }>(),
  upsert: vi.fn(),
  publicationUpsert: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/db', () => ({
  prisma: {
    guideDraft: { upsert: mocks.upsert },
    publishedGuide: { upsert: mocks.publicationUpsert },
  },
}));

import { seedRouterFirmwareGuideDraft } from '@/lib/business/seed-router-firmware-guide';
import {
  routerFirmwareGuide,
  routerFirmwareGuideDraftId,
} from '@/lib/business/router-firmware-guide';

beforeEach(() => {
  mocks.drafts.clear();
  mocks.publications.clear();
  mocks.publications.set(routerFirmwareGuide.slug, {
    isPublished: true,
    sources: routerFirmwareGuide.sources,
  });
  mocks.upsert.mockReset().mockImplementation(async (args: DraftUpsertArgs) => {
    if (!mocks.drafts.has(args.where.id)) mocks.drafts.set(args.where.id, args.create);
    return mocks.drafts.get(args.where.id);
  });
  mocks.publicationUpsert.mockReset().mockImplementation(async (args: UnpublishArgs) => {
    const existing = mocks.publications.get(args.where.slug);
    mocks.publications.set(args.where.slug, {
      isPublished: existing?.isPublished === false ? false : args.create.isPublished,
      sources: existing?.sources ?? args.create.sources,
    });
    return mocks.publications.get(args.where.slug);
  });
});

describe('router firmware guide seed', () => {
  it('idempotently saves the private draft and withdraws the matching public guide', async () => {
    await seedRouterFirmwareGuideDraft();
    await seedRouterFirmwareGuideDraft();

    expect(mocks.drafts.size).toBe(1);
    expect(mocks.drafts.get(routerFirmwareGuideDraftId)).toEqual({
      id: routerFirmwareGuideDraftId,
      title: 'Router Firmware Update Troubleshooting',
      body: routerFirmwareGuide.body,
      status: 'draft',
    });
    expect(mocks.upsert).toHaveBeenCalledTimes(2);
    expect(mocks.upsert).toHaveBeenCalledWith({
      where: { id: routerFirmwareGuideDraftId },
      create: {
        id: routerFirmwareGuideDraftId,
        title: routerFirmwareGuide.title,
        body: routerFirmwareGuide.body,
        status: 'draft',
      },
      update: {},
    });
    expect(mocks.publicationUpsert).toHaveBeenCalledTimes(2);
    expect(mocks.publicationUpsert).toHaveBeenCalledWith({
      where: { slug: routerFirmwareGuide.slug },
      create: { ...routerFirmwareGuide, isPublished: false },
      update: { isPublished: false },
    });
    expect(mocks.publications.get(routerFirmwareGuide.slug)).toEqual({
      isPublished: false,
      sources: routerFirmwareGuide.sources,
    });
  });
});
