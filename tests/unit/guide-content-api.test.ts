import { beforeEach, describe, expect, it, vi } from 'vitest';
import { browserPopUpsGuide } from '@/lib/business/browser-pop-ups-guide';
import { bluetoothConnectionGuide } from '@/lib/business/bluetooth-connection-guide';
import { builtInGuideContent } from '@/lib/business/built-in-guide-content';
import { computerPowerStartupGuide } from '@/lib/business/computer-power-startup-guide';
import { externalMonitorGuide } from '@/lib/business/external-monitor-guide';
import { laptopChargingGuide } from '@/lib/business/laptop-charging-guide';
import { macbookOverheatingGuide } from '@/lib/business/macbook-overheating-guide';
import { printerPaperJamGuide } from '@/lib/business/printer-paper-jam-guide';
import { routerFirmwareGuide } from '@/lib/business/router-firmware-guide';
import { videoCallAudioGuide } from '@/lib/business/video-call-audio-guide';
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

type TestUser = { id: string; email: string; emailVerified: boolean; role: string };

const mocks = vi.hoisted(() => ({
  session: { value: null as TestUser | null },
  findPublished: vi.fn(),
  findPurchases: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: {
    api: {
      getSession: async () => (mocks.session.value ? { user: mocks.session.value } : null),
    },
  },
}));
vi.mock('@/lib/db', () => ({
  prisma: {
    publishedGuide: { findFirst: mocks.findPublished },
    guidePurchase: { findMany: mocks.findPurchases },
  },
}));

import { GET as getGuideContent } from '@/app/api/guides/[slug]/route';

const databaseGuides: PublishedGuideInput[] = [
  bluetoothConnectionGuide,
  browserPopUpsGuide,
  computerPowerStartupGuide,
  externalMonitorGuide,
  printerPaperJamGuide,
  routerFirmwareGuide,
  videoCallAudioGuide,
  macbookOverheatingGuide,
];
const uniqueGuides = Array.from(
  new Map(
    [...Object.values(builtInGuideContent), ...databaseGuides].map((guide) => [guide.slug, guide]),
  ).values(),
);

function guideRequest(slug: string) {
  return new Request(`http://localhost:3000/api/guides/${encodeURIComponent(slug)}`);
}

function guideContext(slug: string) {
  return { params: Promise.resolve({ slug }) };
}

beforeEach(() => {
  mocks.session.value = null;
  mocks.findPublished.mockReset().mockImplementation(({ where }: { where: { slug: string } }) => {
    return Promise.resolve(databaseGuides.find((guide) => guide.slug === where.slug) ?? null);
  });
  mocks.findPurchases.mockReset().mockResolvedValue([]);
});

describe('customer guide content API access', () => {
  it.each(uniqueGuides.map((guide) => guide.slug))(
    'returns only a 25% preview for unpaid %s requests',
    async (slug) => {
      const source = uniqueGuides.find((guide) => guide.slug === slug);
      if (!source) throw new Error(`Missing guide fixture for ${slug}`);
      const response = await getGuideContent(guideRequest(slug), guideContext(slug));
      const result = (await response.json()) as {
        body: string;
        isPreview: boolean;
        lockedLineCount: number;
        sources: unknown[];
        checklist?: unknown[];
      };

      expect(response.status).toBe(200);
      expect(result.isPreview).toBe(true);
      expect(result.body.length).toBeLessThanOrEqual(Math.floor(source.body.length * 0.25));
      expect(result.body.length / source.body.length).toBeLessThanOrEqual(0.25);
      expect(result.body).not.toContain(source.body.slice(-60));
      expect(JSON.stringify(result)).not.toContain(source.body.slice(-60));
      expect(result.sources).toEqual(
        slug === bluetoothConnectionGuide.slug || slug === macbookOverheatingGuide.slug
          ? source.sources
          : [],
      );
      if (slug === 'wifi-help') expect(result.checklist).toBeDefined();
      else expect(result.checklist).toBeUndefined();
      expect(result.lockedLineCount).toBeGreaterThanOrEqual(12);
    },
  );

  it('keeps the laptop guide safety warning readable without exposing its locked sources or checklist', async () => {
    const response = await getGuideContent(
      guideRequest(laptopChargingGuide.slug),
      guideContext(laptopChargingGuide.slug),
    );
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.isPreview).toBe(true);
    expect(result.body).toContain('Stop first if you see a safety warning');
    expect(result.body).toContain('battery or case is swollen');
    expect(result.sources).toEqual([]);
    expect(result.checklist).toBeUndefined();
    expect(JSON.stringify(result)).not.toContain(laptopChargingGuide.body.slice(-60));
  });

  it('shows Bluetooth source links in the unpaid preview without returning the paid guide body', async () => {
    const response = await getGuideContent(
      guideRequest(bluetoothConnectionGuide.slug),
      guideContext(bluetoothConnectionGuide.slug),
    );
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.isPreview).toBe(true);
    expect(result.sources).toEqual(bluetoothConnectionGuide.sources);
    expect(result.body.length).toBeLessThanOrEqual(
      Math.floor(bluetoothConnectionGuide.body.length * 0.25),
    );
    expect(result.body).not.toContain(bluetoothConnectionGuide.body.slice(-60));
    expect(JSON.stringify(result)).not.toContain(bluetoothConnectionGuide.body.slice(-60));
    expect(result.sources.map((source: { url: string }) => new URL(source.url).protocol)).toEqual(
      result.sources.map(() => 'https:'),
    );
  });

  it('returns saved MacBook sources to anonymous readers without unlocking the full guide', async () => {
    const response = await getGuideContent(
      guideRequest(macbookOverheatingGuide.slug),
      guideContext(macbookOverheatingGuide.slug),
    );
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(mocks.session.value).toBeNull();
    expect(result).toMatchObject({
      slug: macbookOverheatingGuide.slug,
      isPreview: true,
      sources: macbookOverheatingGuide.sources,
    });
    expect(result.body).toContain('Discontinue use and seek Apple or qualified service');
    expect(result.body).toContain('not Apple-published danger thresholds');
    expect(result.body.length).toBeLessThanOrEqual(
      Math.floor(macbookOverheatingGuide.body.length * 0.25),
    );
    expect(result.body).not.toContain(macbookOverheatingGuide.body.slice(-60));
    expect(mocks.findPurchases).not.toHaveBeenCalled();
  });

  it.each(['view', 'print'] as const)(
    'returns the full MacBook guide only after a paid %s entitlement',
    async (option) => {
      mocks.session.value = {
        id: 'buyer-macbook',
        email: 'buyer@example.test',
        emailVerified: true,
        role: 'user',
      };
      mocks.findPurchases.mockResolvedValue([
        {
          userId: 'buyer-macbook',
          guideSlug: macbookOverheatingGuide.slug,
          option,
          status: 'paid',
        },
      ]);

      const response = await getGuideContent(
        guideRequest(macbookOverheatingGuide.slug),
        guideContext(macbookOverheatingGuide.slug),
      );
      const result = await response.json();

      expect(response.status).toBe(200);
      expect(result).toMatchObject({
        body: macbookOverheatingGuide.body,
        sources: macbookOverheatingGuide.sources,
        isPreview: false,
        lockedLineCount: 0,
      });
      expect(mocks.findPurchases).toHaveBeenCalledWith({
        where: {
          userId: 'buyer-macbook',
          guideSlug: macbookOverheatingGuide.slug,
          status: 'paid',
        },
        select: { userId: true, guideSlug: true, option: true, status: true },
      });
    },
  );

  it.each(['view', 'print'] as const)(
    'returns the full Bluetooth guide only after this buyer has a paid %s entitlement',
    async (option) => {
      mocks.session.value = {
        id: 'buyer-a',
        email: 'buyer@example.test',
        emailVerified: true,
        role: 'user',
      };
      mocks.findPurchases.mockResolvedValue([
        {
          userId: 'buyer-a',
          guideSlug: bluetoothConnectionGuide.slug,
          option,
          status: 'paid',
        },
      ]);

      const response = await getGuideContent(
        guideRequest(bluetoothConnectionGuide.slug),
        guideContext(bluetoothConnectionGuide.slug),
      );
      const result = await response.json();

      expect(response.status).toBe(200);
      expect(result).toMatchObject({
        body: bluetoothConnectionGuide.body,
        sources: bluetoothConnectionGuide.sources,
        isPreview: false,
        lockedLineCount: 0,
      });
      expect(mocks.findPurchases).toHaveBeenCalledWith({
        where: {
          userId: 'buyer-a',
          guideSlug: bluetoothConnectionGuide.slug,
          status: 'paid',
        },
        select: { userId: true, guideSlug: true, option: true, status: true },
      });
    },
  );

  it.each(['view', 'print'] as const)(
    'returns the full router firmware guide only after this buyer has a paid %s entitlement',
    async (option) => {
      mocks.session.value = {
        id: 'buyer-a',
        email: 'buyer@example.test',
        emailVerified: true,
        role: 'user',
      };
      mocks.findPurchases.mockResolvedValue([
        {
          userId: 'buyer-a',
          guideSlug: routerFirmwareGuide.slug,
          option,
          status: 'paid',
        },
      ]);

      const response = await getGuideContent(
        guideRequest(routerFirmwareGuide.slug),
        guideContext(routerFirmwareGuide.slug),
      );
      const result = await response.json();

      expect(response.status).toBe(200);
      expect(result).toMatchObject({
        body: routerFirmwareGuide.body,
        sources: routerFirmwareGuide.sources,
        isPreview: false,
        lockedLineCount: 0,
      });
      expect(mocks.findPurchases).toHaveBeenCalledWith({
        where: {
          userId: 'buyer-a',
          guideSlug: routerFirmwareGuide.slug,
          status: 'paid',
        },
        select: { userId: true, guideSlug: true, option: true, status: true },
      });
    },
  );

  it.each(['view', 'print'] as const)(
    'returns the full laptop guide after this account has a paid %s entitlement',
    async (option) => {
      mocks.session.value = {
        id: 'buyer-a',
        email: 'buyer@example.test',
        emailVerified: true,
        role: 'user',
      };
      mocks.findPurchases.mockResolvedValue([
        { userId: 'buyer-a', guideSlug: laptopChargingGuide.slug, option, status: 'paid' },
      ]);

      const response = await getGuideContent(
        guideRequest(laptopChargingGuide.slug),
        guideContext(laptopChargingGuide.slug),
      );
      const result = await response.json();

      expect(response.status).toBe(200);
      expect(result).toMatchObject({
        body: laptopChargingGuide.body,
        sources: laptopChargingGuide.sources,
        isPreview: false,
        lockedLineCount: 0,
      });
      expect(mocks.findPurchases).toHaveBeenCalledWith({
        where: { userId: 'buyer-a', guideSlug: laptopChargingGuide.slug, status: 'paid' },
        select: { userId: true, guideSlug: true, option: true, status: true },
      });
    },
  );

  it('does not unlock full content from another account’s paid row', async () => {
    mocks.session.value = {
      id: 'buyer-a',
      email: 'buyer@example.test',
      emailVerified: true,
      role: 'user',
    };
    mocks.findPurchases.mockResolvedValue([
      { userId: 'buyer-b', guideSlug: laptopChargingGuide.slug, option: 'print', status: 'paid' },
    ]);

    const response = await getGuideContent(
      guideRequest(laptopChargingGuide.slug),
      guideContext(laptopChargingGuide.slug),
    );
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.isPreview).toBe(true);
    expect(result.body).not.toContain(laptopChargingGuide.body.slice(-60));
    expect(mocks.findPurchases).toHaveBeenCalledWith({
      where: { userId: 'buyer-a', guideSlug: laptopChargingGuide.slug, status: 'paid' },
      select: { userId: true, guideSlug: true, option: true, status: true },
    });
  });
});
