import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findFirst: vi.fn(),
  findMany: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/db', () => ({
  prisma: {
    publishedGuide: {
      findFirst: mocks.findFirst,
      findMany: mocks.findMany,
    },
  },
}));
vi.mock('@/lib/require-auth', () => ({ getSessionUser: vi.fn() }));

import { GET as getGuide } from '@/app/api/guides/[slug]/route';
import { GET as getGuideMetadata } from '@/app/api/guides/[slug]/metadata/route';
import { GET as getPublicGuides } from '@/app/api/guides/route';
import { routerFirmwareGuide } from '@/lib/business/router-firmware-guide';

const guideContext = { params: Promise.resolve({ slug: routerFirmwareGuide.slug }) };

beforeEach(() => {
  mocks.findFirst.mockReset().mockResolvedValue(null);
  mocks.findMany.mockReset().mockResolvedValue([]);
});

describe('router firmware guide public access', () => {
  it('keeps the guide absent from public content, metadata, and directory responses', async () => {
    const content = await getGuide(
      new Request(`http://localhost:3000/api/guides/${routerFirmwareGuide.slug}`),
      guideContext,
    );
    const metadata = await getGuideMetadata(
      new Request(`http://localhost:3000/api/guides/${routerFirmwareGuide.slug}/metadata`),
      guideContext,
    );
    const directory = await getPublicGuides();

    expect(content.status).toBe(404);
    await expect(content.json()).resolves.toEqual({ error: 'not_found' });
    expect(metadata.status).toBe(404);
    await expect(metadata.json()).resolves.toEqual({ error: 'not_found' });
    await expect(directory.json()).resolves.toEqual({ items: [] });
    expect(mocks.findFirst).toHaveBeenCalledWith({
      where: { slug: routerFirmwareGuide.slug, isPublished: true },
      select: { slug: true, title: true, description: true, audience: true },
    });
    expect(mocks.findMany).toHaveBeenCalledWith({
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
  });
});
