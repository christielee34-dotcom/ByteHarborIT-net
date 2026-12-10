import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findGuideSummary: vi.fn(),
  findGuideContent: vi.fn(),
  requireAuth: vi.fn(),
  findPurchases: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/business/guide-access', () => ({
  findGuideSummary: mocks.findGuideSummary,
  findGuideContent: mocks.findGuideContent,
}));
vi.mock('@/lib/require-auth', () => ({ requireAuth: mocks.requireAuth }));
vi.mock('@/lib/db', () => ({
  prisma: { guidePurchase: { findMany: mocks.findPurchases } },
}));

import { GET as getGuide } from '@/app/api/guides/[slug]/route';
import { printerPaperJamChecklist, printerPaperJamGuide } from '@/lib/business/printer-paper-jam-guide';

const guideResponse = {
  ...printerPaperJamGuide,
  checklist: printerPaperJamChecklist,
};

function guideRequest(slug: string) {
  return getGuide(new Request(`http://localhost:3000/api/guides/${slug}`), {
    params: Promise.resolve({ slug }),
  });
}

beforeEach(() => {
  mocks.findGuideSummary.mockReset().mockResolvedValue({
    title: printerPaperJamGuide.title,
    description: printerPaperJamGuide.description,
    audience: printerPaperJamGuide.audience,
  });
  mocks.findGuideContent.mockReset().mockResolvedValue(guideResponse);
  mocks.requireAuth.mockReset().mockRejectedValue(new Response('Unauthorized', { status: 401 }));
  mocks.findPurchases.mockReset().mockResolvedValue([]);
});

describe('public printer paper-jam guide API', () => {
  it('returns the complete checklist guide to a signed-out visitor without checking purchases', async () => {
    const response = await guideRequest('printer-paper-jam');

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('public');
    const body = await response.json();
    expect(body.slug).toBe('printer-paper-jam');
    expect(body.body).toContain('## Stop and contact service');
    expect(body.checklist).toHaveLength(8);
    expect(body.sources).toHaveLength(13);
    expect(body.body).toContain('snapshot steps unverified');
    expect(body.body).toContain('does not identify this LaserJet family');
    expect(mocks.requireAuth).not.toHaveBeenCalled();
    expect(mocks.findPurchases).not.toHaveBeenCalled();
  });

  it('keeps other guide content behind authentication and purchase checks', async () => {
    const response = await guideRequest('router-connection-checks');

    expect(response.status).toBe(401);
    expect(mocks.requireAuth).toHaveBeenCalledOnce();
    expect(mocks.findPurchases).not.toHaveBeenCalled();
  });
});
