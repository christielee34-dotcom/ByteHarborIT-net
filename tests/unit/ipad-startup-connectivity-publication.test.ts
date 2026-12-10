import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ipadStartupConnectivityGuide } from '@/lib/business/ipad-startup-connectivity-guide';

const mocks = vi.hoisted(() => ({
  transaction: vi.fn(),
  draftUpsert: vi.fn(),
  draftRead: vi.fn(),
  publicationUpsert: vi.fn(),
  publicationRead: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/db', () => ({ prisma: { $transaction: mocks.transaction } }));

import { publishIpadStartupConnectivityGuideSeed } from '@/lib/business/publish-ipad-startup-connectivity-guide-seed';

const savedDraft = {
  id: 'byteharbor-ipad-startup-connectivity-troubleshooting-v1',
  title: ipadStartupConnectivityGuide.title,
  body: ipadStartupConnectivityGuide.body,
  status: 'draft',
  createdAt: new Date('2026-12-04T10:00:00.000Z'),
};
const savedPublication = {
  id: 'published-ipad-startup-guide',
  ...ipadStartupConnectivityGuide,
  isPublished: true,
  publishedAt: new Date('2026-12-04T10:01:00.000Z'),
  updatedAt: new Date('2026-12-04T10:01:00.000Z'),
};

beforeEach(() => {
  mocks.draftUpsert.mockReset().mockResolvedValue(savedDraft);
  mocks.draftRead.mockReset().mockResolvedValue(savedDraft);
  mocks.publicationUpsert.mockReset().mockResolvedValue(savedPublication);
  mocks.publicationRead
    .mockReset()
    .mockResolvedValueOnce(null)
    .mockResolvedValue(savedPublication);
  mocks.transaction.mockReset().mockImplementation(async (work) =>
    work({
      guideDraft: { upsert: mocks.draftUpsert, findUnique: mocks.draftRead },
      publishedGuide: { upsert: mocks.publicationUpsert, findUnique: mocks.publicationRead },
    } as never),
  );
});

describe('iPad guide startup publication', () => {
  it('saves one draft and publishes it only after reading back its unchanged content', async () => {
    await publishIpadStartupConnectivityGuideSeed();

    expect(mocks.draftUpsert).toHaveBeenCalledWith({
      where: { id: savedDraft.id },
      create: {
        id: savedDraft.id,
        title: ipadStartupConnectivityGuide.title,
        body: ipadStartupConnectivityGuide.body,
        status: 'draft',
      },
      update: {},
    });
    expect(mocks.draftRead).toHaveBeenCalledWith({ where: { id: savedDraft.id } });
    expect(mocks.publicationUpsert).toHaveBeenCalledWith({
      where: { slug: ipadStartupConnectivityGuide.slug },
      create: expect.objectContaining({
        title: savedDraft.title,
        body: savedDraft.body,
        sources: ipadStartupConnectivityGuide.sources,
        isPublished: true,
      }),
      update: {},
    });
    expect(mocks.publicationRead).toHaveBeenCalledTimes(2);
  });

  it('is idempotent and leaves a later publication edit or withdrawal untouched', async () => {
    const laterPublication = {
      ...savedPublication,
      title: 'Owner-edited iPad guide title',
      isPublished: false,
    };
    mocks.publicationRead.mockReset().mockResolvedValue(laterPublication);

    await publishIpadStartupConnectivityGuideSeed();

    expect(mocks.draftUpsert).not.toHaveBeenCalled();
    expect(mocks.publicationUpsert).not.toHaveBeenCalled();
    expect(mocks.publicationRead).toHaveBeenCalledWith({
      where: { slug: ipadStartupConnectivityGuide.slug },
    });
  });

  it('does not publish over a later edit to the saved draft', async () => {
    mocks.publicationRead.mockReset().mockResolvedValue(null);
    mocks.draftRead.mockResolvedValue({ ...savedDraft, body: 'Owner-edited draft content.' });

    await publishIpadStartupConnectivityGuideSeed();

    expect(mocks.draftUpsert).toHaveBeenCalledWith(expect.objectContaining({ update: {} }));
    expect(mocks.publicationUpsert).not.toHaveBeenCalled();
  });
});
