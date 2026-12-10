import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HomeGuideDiscovery } from '@/components/custom/home-guide-discovery';
import { apiFetch } from '@/lib/api-client';
import { PublishedGuideDirectory } from '@/lib/contracts/published-guide';

type GuideRecord = {
  id: string;
  slug: string;
  title: string;
  description: string;
  audience: string;
  isPublished: boolean;
  publishedAt: Date;
};

const mocks = vi.hoisted(() => ({ findMany: vi.fn() }));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/db', () => ({
  prisma: { publishedGuide: { findMany: mocks.findMany } },
}));
vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));

import { GET as getPublishedGuides } from '@/app/api/guides/route';

const guideRecords: GuideRecord[] = [
  {
    id: 'guide-oldest',
    slug: 'printer-connection-checks',
    title: 'Printer connection checks',
    description: 'Check a printer connection.',
    audience: 'Home users',
    isPublished: true,
    publishedAt: new Date('2026-10-01T10:00:00.000Z'),
  },
  {
    id: 'guide-draft',
    slug: 'draft-router-reset',
    title: 'Draft router reset',
    description: 'An unpublished draft.',
    audience: 'Home users',
    isPublished: false,
    publishedAt: new Date('2026-12-01T10:00:00.000Z'),
  },
  {
    id: 'guide-newest',
    slug: 'wifi-keeps-dropping',
    title: 'What to check when Wi-Fi keeps dropping',
    description: 'Trace an intermittent connection.',
    audience: 'Home users',
    isPublished: true,
    publishedAt: new Date('2026-11-20T10:00:00.000Z'),
  },
  {
    id: 'guide-middle',
    slug: 'laptop-overheating-checks',
    title: 'Laptop overheating checks',
    description: 'Identify when to stop using a hot laptop.',
    audience: 'Home users',
    isPublished: true,
    publishedAt: new Date('2026-11-10T10:00:00.000Z'),
  },
  {
    id: 'guide-third',
    slug: 'video-call-audio-checks',
    title: 'Video-call audio checks',
    description: 'Troubleshoot microphone and speaker issues.',
    audience: 'Home users',
    isPublished: true,
    publishedAt: new Date('2026-11-05T10:00:00.000Z'),
  },
];

const apiFetchMock = vi.mocked(apiFetch);
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  mocks.findMany.mockReset().mockImplementation(
    ({ where }: { where: { isPublished: boolean } }): Promise<GuideRecord[]> =>
      Promise.resolve(
        guideRecords
          .filter((guide) => guide.isPublished === where.isPublished)
          .sort((first, second) => second.publishedAt.getTime() - first.publishedAt.getTime()),
      ),
  );
  apiFetchMock.mockReset();
  container = document.createElement('div');
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('home guide discovery', () => {
  it('renders the three newest published guides in order and excludes drafts', async () => {
    const response = await getPublishedGuides();
    const directory = PublishedGuideDirectory.parse(await response.json());

    expect(response.status).toBe(200);
    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { isPublished: true },
        orderBy: { publishedAt: 'desc' },
      }),
    );
    expect(directory.items.map((guide) => guide.slug)).toEqual([
      'wifi-keeps-dropping',
      'laptop-overheating-checks',
      'video-call-audio-checks',
      'printer-connection-checks',
    ]);
    expect(directory.items.map((guide) => guide.title)).not.toContain('Draft router reset');

    apiFetchMock.mockResolvedValueOnce(directory as never);
    await act(async () => root.render(<HomeGuideDiscovery />));
    await act(async () => Promise.resolve());

    const links = Array.from(container.querySelectorAll('.bh-home-guide-card a'));
    expect(links).toHaveLength(3);
    expect(links.map((link) => link.textContent?.replace('Read guide', '').trim())).toEqual([
      'What to check when Wi-Fi keeps dropping',
      'Laptop overheating checks',
      'Video-call audio checks',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/wifi-keeps-dropping',
      '/laptop-overheating-checks',
      '/video-call-audio-checks',
    ]);
    expect(container.textContent).not.toContain('Draft router reset');
    expect(container.textContent).not.toContain('Printer connection checks');
  });
});
