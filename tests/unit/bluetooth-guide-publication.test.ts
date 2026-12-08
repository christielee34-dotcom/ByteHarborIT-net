import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bluetoothConnectionGuide } from '@/lib/business/bluetooth-connection-guide';

const mocks = vi.hoisted(() => ({
  transaction: vi.fn(),
  draftUpsert: vi.fn(),
  draftRead: vi.fn(),
  publicationUpsert: vi.fn(),
  publicationRead: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/db', () => ({ prisma: { $transaction: mocks.transaction } }));

import { publishBluetoothGuideSeed } from '@/lib/business/publish-bluetooth-guide-seed';

const savedDraft = {
  id: 'bluetooth-connection-help-v1',
  title: bluetoothConnectionGuide.title,
  body: bluetoothConnectionGuide.body,
  status: 'draft',
  createdAt: new Date('2026-11-27T10:00:00.000Z'),
};

const savedPublication = {
  ...bluetoothConnectionGuide,
  id: 'published-bluetooth-guide',
  isPublished: false,
  publishedAt: new Date('2026-11-27T10:01:00.000Z'),
  updatedAt: new Date('2026-11-27T10:01:00.000Z'),
};

beforeEach(() => {
  mocks.draftUpsert.mockReset().mockResolvedValue(savedDraft);
  mocks.draftRead.mockReset().mockResolvedValue(savedDraft);
  mocks.publicationUpsert.mockReset().mockResolvedValue(savedPublication);
  mocks.publicationRead
    .mockReset()
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce(savedPublication);
  mocks.transaction.mockReset().mockImplementation(async (work) =>
    work({
      guideDraft: { upsert: mocks.draftUpsert, findUnique: mocks.draftRead },
      publishedGuide: { upsert: mocks.publicationUpsert, findUnique: mocks.publicationRead },
    } as never),
  );
});

describe('Bluetooth guide persistence and publication', () => {
  it('reads back the saved draft and sourced publication before marking it published', async () => {
    await publishBluetoothGuideSeed();

    expect(mocks.draftUpsert).toHaveBeenCalledWith({
      where: { id: 'bluetooth-connection-help-v1' },
      create: {
        id: 'bluetooth-connection-help-v1',
        title: bluetoothConnectionGuide.title,
        body: bluetoothConnectionGuide.body,
        status: 'draft',
      },
      update: {},
    });
    expect(mocks.draftRead).toHaveBeenCalledWith({ where: { id: savedDraft.id } });
    expect(mocks.publicationRead).toHaveBeenCalledTimes(2);
    expect(mocks.publicationUpsert).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        create: expect.objectContaining({
          title: savedDraft.title,
          body: savedDraft.body,
          sources: bluetoothConnectionGuide.sources,
          isPublished: false,
        }),
      }),
    );
    expect(mocks.publicationRead.mock.invocationCallOrder[1]).toBeLessThan(
      mocks.publicationUpsert.mock.invocationCallOrder[1] ?? Number.POSITIVE_INFINITY,
    );
    expect(mocks.publicationUpsert).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        where: { slug: bluetoothConnectionGuide.slug },
        update: expect.objectContaining({ isPublished: true }),
      }),
    );
    expect(bluetoothConnectionGuide.sources).toHaveLength(4);
    expect(bluetoothConnectionGuide.sources.every((source) => source.url.startsWith('https://'))).toBe(
      true,
    );
  });

  it('does not publish when persisted source read-back is empty', async () => {
    mocks.publicationRead
      .mockReset()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...savedPublication, sources: [] });

    await expect(publishBluetoothGuideSeed()).rejects.toThrow(
      'Bluetooth guide draft read-back is incomplete; publication was skipped.',
    );

    expect(mocks.publicationUpsert).toHaveBeenCalledOnce();
  });

  it('uses the default public slug and does not claim guidance for unresearched printer brands', () => {
    expect(bluetoothConnectionGuide.slug).toBe('bluetooth-connection-help');
    expect(bluetoothConnectionGuide.body).toContain(
      'It does not provide Canon, Brother, Epson, Lexmark, or Xerox-specific Bluetooth instructions.',
    );
  });

  it('keeps the low-risk checks in the requested sequence and includes each escalation boundary', () => {
    const orderedChecks = [
      'Check power and batteries.',
      'Bring devices close and enable discovery.',
      'Restart the connection.',
      'Check the host\'s Bluetooth setting.',
      'iPhone and iPad app permissions',
      'Windows: remove and pair again',
      'Windows: check the Bluetooth driver',
      'HP PC radio, peripheral, and interference checks',
    ];
    const positions = orderedChecks.map((step) => bluetoothConnectionGuide.body.indexOf(step));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((left, right) => left - right));
    expect(bluetoothConnectionGuide.body).toContain('swollen battery');
    expect(bluetoothConnectionGuide.body).toContain('password or one-time code');
    expect(bluetoothConnectionGuide.body).toContain('disable antivirus or firewall protections');
    expect(bluetoothConnectionGuide.body).toContain('Factory resets, firmware changes, and advanced diagnostic tools');
  });
});
