import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ findPublished: vi.fn() }));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/db', () => ({
  prisma: { publishedGuide: { findFirst: mocks.findPublished } },
}));

import { findGuideContent } from '@/lib/business/guide-access';
import {
  printerPaperJamChecklist,
  printerPaperJamGuide,
} from '@/lib/business/printer-paper-jam-guide';

beforeEach(() => {
  mocks.findPublished.mockReset().mockResolvedValue({
    slug: 'printer-paper-jam',
    title: printerPaperJamGuide.title,
    description: printerPaperJamGuide.description,
    audience: printerPaperJamGuide.audience,
    body: 'Stale stored copy.',
    sources: [],
  });
});

describe('printer paper-jam published content source', () => {
  it('serves the current checked-in safety copy and citations for the published slug', async () => {
    const guide = await findGuideContent('printer-paper-jam');

    expect(guide?.body).toBe(printerPaperJamGuide.body);
    expect(guide?.body).toContain('Send a test print only if the exact-model instructions direct you to.');
    expect(guide?.sources).toEqual(printerPaperJamGuide.sources);
    expect(guide?.checklist).toEqual(printerPaperJamChecklist);
    expect(mocks.findPublished).toHaveBeenCalledWith({
      where: { slug: 'printer-paper-jam', isPublished: true },
    });
  });

  it('does not expose the checked-in content after the guide is unpublished', async () => {
    mocks.findPublished.mockResolvedValue(null);

    await expect(findGuideContent('printer-paper-jam')).resolves.toBeNull();
  });
});
