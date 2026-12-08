import { beforeEach, describe, expect, it, vi } from 'vitest';
import { routerFirmwareGuide } from '@/lib/business/router-firmware-guide';
import { iphoneStartupConnectivityGuide } from '@/lib/business/iphone-startup-connectivity-guide';
import { ipadStartupConnectivityGuide } from '@/lib/business/ipad-startup-connectivity-guide';
import { createGuidePreview } from '@/lib/business/guide-preview';

const mocks = vi.hoisted(() => ({
  findManyPublished: vi.fn(),
  findPublished: vi.fn(),
  findManyDraft: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => null } },
}));
vi.mock('@/lib/db', () => ({
  prisma: {
    publishedGuide: {
      findMany: mocks.findManyPublished,
      findFirst: mocks.findPublished,
    },
    guideDraft: { findMany: mocks.findManyDraft },
  },
}));

import { GET as getPublishedDirectory } from '@/app/api/guides/route';
import { GET as getPublishedGuide } from '@/app/api/guides/[slug]/route';

const publishedRow = {
  id: 'published-router-firmware-guide',
  ...routerFirmwareGuide,
  isPublished: true,
  publishedAt: new Date('2026-11-25T10:00:00.000Z'),
  updatedAt: new Date('2026-11-25T10:00:00.000Z'),
};
const withdrawnRow = { ...publishedRow, id: 'withdrawn-1', slug: 'withdrawn-guide', isPublished: false };
const iphonePublishedRow = {
  id: 'published-iphone-startup-connectivity-guide',
  ...iphoneStartupConnectivityGuide,
  isPublished: true,
  publishedAt: new Date('2026-12-04T10:00:00.000Z'),
  updatedAt: new Date('2026-12-04T10:00:00.000Z'),
};
const ipadPublishedRow = {
  id: 'published-ipad-startup-connectivity-guide',
  ...ipadStartupConnectivityGuide,
  isPublished: true,
  publishedAt: new Date('2026-12-04T10:01:00.000Z'),
  updatedAt: new Date('2026-12-04T10:01:00.000Z'),
};

beforeEach(() => {
  mocks.findManyPublished.mockReset().mockImplementation(
    ({ where }: { where: { isPublished: boolean } }) =>
      Promise.resolve(where.isPublished ? [publishedRow] : [publishedRow, withdrawnRow]),
  );
  mocks.findPublished.mockReset().mockResolvedValue(publishedRow);
  mocks.findManyDraft.mockReset().mockResolvedValue([]);
});

describe('public published guide reads', () => {
  it('resolves the router guide slug to its public preview and metadata', async () => {
    const response = await getPublishedGuide(new Request('http://localhost:3000/api/guides/router-firmware-help'), {
      params: Promise.resolve({ slug: publishedRow.slug }),
    });

    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result).toMatchObject({
      slug: publishedRow.slug,
      title: publishedRow.title,
      description: publishedRow.description,
      audience: publishedRow.audience,
      isPreview: true,
      sources: [],
    });
    expect(result.body.length).toBeLessThan(publishedRow.body.length);
    expect(mocks.findPublished).toHaveBeenCalledWith({
      where: { slug: publishedRow.slug, isPublished: true },
    });
    expect(mocks.findManyDraft).not.toHaveBeenCalled();
  });

  it('serves the signed-out iPhone guide preview with its first checks and Apple sources', async () => {
    mocks.findPublished.mockResolvedValue(iphonePublishedRow);

    const response = await getPublishedGuide(
      new Request(`http://localhost:3000/api/guides/${iphoneStartupConnectivityGuide.slug}`),
      { params: Promise.resolve({ slug: iphoneStartupConnectivityGuide.slug }) },
    );

    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result).toMatchObject({
      slug: iphoneStartupConnectivityGuide.slug,
      title: iphoneStartupConnectivityGuide.title,
      body: createGuidePreview(iphoneStartupConnectivityGuide.body).body,
      sources: iphoneStartupConnectivityGuide.sources,
      isPreview: true,
    });
    expect(result.body).toContain('screen is frozen');
    expect(result.body).toContain('Wi-Fi is on');
    expect(result.body).toContain('Airplane Mode on for at least 15 seconds');
    expect(result.body).toContain('recent backup');
    expect(result.body).toContain('factory restore erases the device');
    expect(mocks.findPublished).toHaveBeenCalledWith({
      where: { slug: iphoneStartupConnectivityGuide.slug, isPublished: true },
    });
    expect(mocks.findManyDraft).not.toHaveBeenCalled();
  });

  it('serves the signed-out iPad guide preview with safe first checks and Apple source links', async () => {
    mocks.findPublished.mockResolvedValue(ipadPublishedRow);

    const response = await getPublishedGuide(
      new Request(`http://localhost:3000/api/guides/${ipadStartupConnectivityGuide.slug}`),
      { params: Promise.resolve({ slug: ipadStartupConnectivityGuide.slug }) },
    );

    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result).toMatchObject({
      slug: ipadStartupConnectivityGuide.slug,
      title: ipadStartupConnectivityGuide.title,
      audience: 'iPad owners',
      body: createGuidePreview(ipadStartupConnectivityGuide.body).body,
      sources: ipadStartupConnectivityGuide.sources,
      isPreview: true,
    });
    expect(result.body).toContain('Settings > Wi-Fi');
    expect(result.body).toContain('recent backup');
    expect(result.body).toContain('For swelling, unusual heat');
    expect(result.sources).toContainEqual(
      expect.objectContaining({ url: 'https://support.apple.com/en-us/118426' }),
    );
    expect(mocks.findPublished).toHaveBeenCalledWith({
      where: { slug: ipadStartupConnectivityGuide.slug, isPublished: true },
    });
    expect(mocks.findManyDraft).not.toHaveBeenCalled();
  });

  it('returns 404 without guide content for an unpublished or unknown slug', async () => {
    mocks.findPublished.mockResolvedValue(null);

    const response = await getPublishedGuide(new Request('http://localhost:3000/api/guides/private-draft'), {
      params: Promise.resolve({ slug: 'private-draft' }),
    });

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: 'not_found' });
    expect(mocks.findManyDraft).not.toHaveBeenCalled();
  });

  it('lists only published records with one summary for each slug', async () => {
    const response = await getPublishedDirectory();

    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result).toEqual({
      items: [
        {
          id: publishedRow.id,
          slug: publishedRow.slug,
          title: publishedRow.title,
          description: publishedRow.description,
          audience: publishedRow.audience,
          publishedAt: publishedRow.publishedAt.toISOString(),
        },
      ],
    });
    expect(result.items.map((item: { slug: string }) => item.slug)).not.toContain(withdrawnRow.slug);
    expect(mocks.findManyPublished).toHaveBeenCalledWith({
      where: { isPublished: true },
      orderBy: { publishedAt: 'desc' },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        audience: true,
        publishedAt: true,
      },
    });
    expect(mocks.findManyDraft).not.toHaveBeenCalled();
  });

  it('lists the published iPhone guide under its public title and destination', async () => {
    mocks.findManyPublished.mockResolvedValue([publishedRow, iphonePublishedRow]);

    const response = await getPublishedDirectory();

    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.items).toContainEqual({
      id: iphonePublishedRow.id,
      slug: iphoneStartupConnectivityGuide.slug,
      title: iphoneStartupConnectivityGuide.title,
      description: iphoneStartupConnectivityGuide.description,
      audience: iphoneStartupConnectivityGuide.audience,
      publishedAt: iphonePublishedRow.publishedAt.toISOString(),
    });
    expect(result.items.map((item: { slug: string }) => item.slug)).toContain(
      iphoneStartupConnectivityGuide.slug,
    );
    expect(mocks.findManyPublished).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isPublished: true } }),
    );
  });

  it('lists the published iPad guide for signed-out directory consumers', async () => {
    mocks.findManyPublished.mockResolvedValue([publishedRow, ipadPublishedRow]);

    const response = await getPublishedDirectory();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      items: expect.arrayContaining([
        expect.objectContaining({
          slug: ipadStartupConnectivityGuide.slug,
          title: ipadStartupConnectivityGuide.title,
          audience: 'iPad owners',
        }),
      ]),
    });
    expect(mocks.findManyPublished).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isPublished: true } }),
    );
  });
});
