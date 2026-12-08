import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findPublished: vi.fn(),
  getBlogSitemapEntriesResult: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/server', () => ({ connection: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/lib/site', () => ({ siteUrl: 'https://byteharbor.example.test' }));
vi.mock('@/lib/db', () => ({
  prisma: { publishedGuide: { findMany: mocks.findPublished } },
}));
vi.mock('@/lib/business/babylovegrowth-blog', () => ({
  getBlogSitemapEntriesResult: mocks.getBlogSitemapEntriesResult,
}));

import sitemap from '@/app/sitemap';

const origin = 'https://byteharbor.example.test';
const makeGuide = (slug: string, updatedAt: string, isPublished = true) => ({
  slug,
  updatedAt: new Date(updatedAt),
  isPublished,
});

const guideRows = [
  makeGuide('browser-pop-ups', '2026-11-25T10:00:00.000Z'),
  makeGuide('laptop-wont-charge', '2026-11-25T10:01:00.000Z'),
  makeGuide('video-call-audio-troubleshooting', '2026-11-25T10:02:00.000Z'),
  makeGuide('external-monitor-not-detected', '2026-11-25T10:03:00.000Z'),
  makeGuide('router-firmware-help', '2026-11-25T10:04:00.000Z'),
  makeGuide('computer-wont-turn-on-or-start', '2026-11-25T10:05:00.000Z'),
  makeGuide('printer-paper-jam', '2026-11-25T10:06:00.000Z'),
  makeGuide('macbook-overheating', '2026-11-25T10:07:00.000Z'),
  makeGuide('macbook-camera-not-working', '2026-11-25T10:08:00.000Z'),
  makeGuide('bluetooth-connection-help', '2026-11-25T10:09:00.000Z'),
  makeGuide('router-connection-checks', '2026-11-25T10:10:00.000Z'),
  makeGuide('router-connection-checks', '2026-11-25T10:11:00.000Z'),
  makeGuide('draft-guide', '2026-11-25T10:12:00.000Z', false),
  makeGuide('withdrawn-guide', '2026-11-25T10:13:00.000Z', false),
  makeGuide('admin', '2026-11-25T10:14:00.000Z'),
  makeGuide('dashboard', '2026-11-25T10:15:00.000Z'),
  makeGuide('login', '2026-11-25T10:16:00.000Z'),
  makeGuide('signup', '2026-11-25T10:17:00.000Z'),
  makeGuide('profile', '2026-11-25T10:18:00.000Z'),
  makeGuide('checkout', '2026-11-25T10:19:00.000Z'),
  makeGuide('faq', '2026-11-25T10:20:00.000Z'),
];

beforeEach(() => {
  mocks.getBlogSitemapEntriesResult.mockReset().mockResolvedValue({
    status: 'ready',
    entries: [
      {
        slug: 'microphone-not-working',
        created_at: '2026-12-06T15:00:00.000Z',
        updated_at: '2026-12-06T16:00:00.000Z',
        published_at: '2026-12-06T16:00:00.000Z',
        languageCode: 'en',
      },
      {
        slug: 'wifi-keeps-disconnecting',
        created_at: '2026-12-05T15:00:00.000Z',
        updated_at: '2026-12-05T16:00:00.000Z',
        published_at: '2026-12-05T16:00:00.000Z',
        languageCode: 'en',
      },
    ],
  });
  mocks.findPublished.mockReset().mockImplementation(
    ({ where }: { where: { isPublished: boolean } }) =>
      Promise.resolve(
        where.isPublished ? guideRows.filter((guide) => guide.isPublished) : guideRows,
      ),
  );
});

describe('public sitemap routes', () => {
  it('lists ByteHarbor pages and static guides once at the configured origin', async () => {
    const entries = await sitemap();
    const paths = entries.map((entry) => new URL(entry.url).pathname);
    const expectedPaths = [
      '/',
      '/request',
      '/it-consulting',
      '/guides',
      '/faq',
      '/wifi-help',
      '/slow-computer-help',
      '/printer-help',
      '/browser-pop-ups',
      '/laptop-wont-charge',
      '/iphone-wi-fi-wont-connect',
      '/macbook-wont-turn-on',
      '/ipad-apps-freezing',
      '/samsung-galaxy-wi-fi-wont-connect',
      '/pixel-bluetooth-wont-pair',
      '/blog/microphone-not-working',
      '/blog/wifi-keeps-disconnecting',
    ];

    for (const path of expectedPaths) {
      expect(paths.filter((entry) => entry === path), path).toHaveLength(1);
    }
    expect(entries.every((entry) => entry.url.startsWith(`${origin}/`))).toBe(true);
    expect(mocks.getBlogSitemapEntriesResult).toHaveBeenCalledOnce();
  });

  it('includes seeded and database-published guides once with update times when available', async () => {
    const entries = await sitemap();
    const paths = entries.map((entry) => new URL(entry.url).pathname);
    const seededGuidePaths = [
      '/video-call-audio-troubleshooting',
      '/external-monitor-not-detected',
      '/router-firmware-help',
      '/computer-wont-turn-on-or-start',
      '/printer-paper-jam',
      '/macbook-overheating',
      '/macbook-camera-not-working',
      '/bluetooth-connection-help',
    ];

    for (const path of [...seededGuidePaths, '/router-connection-checks']) {
      expect(paths.filter((entry) => entry === path), path).toHaveLength(1);
    }

    const modifiedDate = (path: string) =>
      entries.find((entry) => new URL(entry.url).pathname === path)?.lastModified;
    expect(modifiedDate('/browser-pop-ups')).toEqual(new Date('2026-11-25T10:00:00.000Z'));
    expect(modifiedDate('/laptop-wont-charge')).toEqual(new Date('2026-11-25T10:01:00.000Z'));
    expect(modifiedDate('/router-connection-checks')).toEqual(
      new Date('2026-11-25T10:10:00.000Z'),
    );
    expect(modifiedDate('/wifi-help')).toBeUndefined();
    expect(mocks.findPublished).toHaveBeenCalledWith({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
      orderBy: { publishedAt: 'desc' },
    });
  });

  it('excludes drafts, withdrawn guides, private pages, and checkout routes', async () => {
    const entries = await sitemap();
    const paths = entries.map((entry) => new URL(entry.url).pathname);

    for (const path of [
      '/draft-guide',
      '/withdrawn-guide',
      '/admin',
      '/dashboard',
      '/login',
      '/signup',
      '/profile',
      '/checkout',
      '/checkout/guide',
    ]) {
      expect(paths, path).not.toContain(path);
    }

    expect(paths).toContain('/faq');
    expect(paths.filter((path) => path === '/faq')).toHaveLength(1);
    expect(new Set(paths).size).toBe(paths.length);
  });
});
