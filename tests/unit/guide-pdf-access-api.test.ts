import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bluetoothConnectionGuide } from '@/lib/business/bluetooth-connection-guide';

type TestUser = { id: string; email: string; emailVerified: boolean; role: string };

const mocks = vi.hoisted(() => ({
  session: { value: null as TestUser | null },
  findGuideSummary: vi.fn(),
  findPurchases: vi.fn(),
  renderDocumentPdf: vi.fn(),
  loadPdfFonts: vi.fn(),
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
vi.mock('@/lib/db', () => ({ prisma: { guidePurchase: { findMany: mocks.findPurchases } } }));
vi.mock('@/lib/business/guide-access', () => ({
  findGuideSummary: mocks.findGuideSummary,
  findGuideContent: async () => bluetoothConnectionGuide,
}));
vi.mock('@/lib/pdf/client', () => ({
  renderDocumentPdf: mocks.renderDocumentPdf,
  PdfImageError: class PdfImageError extends Error {},
  PdfLayoutError: class PdfLayoutError extends Error {},
  PdfTooLargeError: class PdfTooLargeError extends Error {},
  UnsupportedPdfCharacterError: class UnsupportedPdfCharacterError extends Error {},
}));
vi.mock('@/lib/pdf/font-config', () => ({ loadPdfFonts: mocks.loadPdfFonts }));

import { GET as getGuidePdf } from '@/app/api/guides/[slug]/pdf/route';

function guidePdfRequest(slug = bluetoothConnectionGuide.slug) {
  return new Request(`http://localhost:3000/api/guides/${slug}/pdf`);
}

function guideContext(slug = bluetoothConnectionGuide.slug) {
  return { params: Promise.resolve({ slug }) };
}

beforeEach(() => {
  mocks.session.value = null;
  mocks.findGuideSummary.mockReset().mockResolvedValue({
    slug: bluetoothConnectionGuide.slug,
    title: bluetoothConnectionGuide.title,
    description: bluetoothConnectionGuide.description,
    audience: bluetoothConnectionGuide.audience,
  });
  mocks.findPurchases.mockReset().mockResolvedValue([]);
  mocks.renderDocumentPdf.mockReset().mockResolvedValue(new Uint8Array([37, 80, 68, 70]));
  mocks.loadPdfFonts.mockReset().mockResolvedValue({ regular: new Uint8Array(), bold: new Uint8Array() });
});

describe('paid guide PDF access API', () => {
  it('rejects guests before querying purchases or rendering a PDF', async () => {
    const response = await getGuidePdf(guidePdfRequest(), guideContext());

    expect(response.status).toBe(401);
    expect(mocks.findPurchases).not.toHaveBeenCalled();
    expect(mocks.renderDocumentPdf).not.toHaveBeenCalled();
  });

  it.each([
    ['a paid view option', [{ userId: 'buyer-a', guideSlug: bluetoothConnectionGuide.slug, option: 'view', status: 'paid' }]],
    ['a pending print option', [{ userId: 'buyer-a', guideSlug: bluetoothConnectionGuide.slug, option: 'print', status: 'pending' }]],
    ['another account’s print option', [{ userId: 'buyer-b', guideSlug: bluetoothConnectionGuide.slug, option: 'print', status: 'paid' }]],
  ])('rejects PDF access with %s', async (_label, purchases) => {
    mocks.session.value = {
      id: 'buyer-a',
      email: 'buyer@example.test',
      emailVerified: true,
      role: 'user',
    };
    mocks.findPurchases.mockResolvedValue(purchases);

    const response = await getGuidePdf(guidePdfRequest(), guideContext());

    expect(response.status).toBe(403);
    expect(mocks.findPurchases).toHaveBeenCalledWith({
      where: { userId: 'buyer-a', guideSlug: bluetoothConnectionGuide.slug, status: 'paid' },
      select: { userId: true, guideSlug: true, option: true, status: true },
    });
    expect(mocks.renderDocumentPdf).not.toHaveBeenCalled();
  });

  it('renders the complete PDF only for the signed-in buyer’s paid print option', async () => {
    mocks.session.value = {
      id: 'buyer-a',
      email: 'buyer@example.test',
      emailVerified: true,
      role: 'user',
    };
    mocks.findPurchases.mockResolvedValue([
      { userId: 'buyer-a', guideSlug: bluetoothConnectionGuide.slug, option: 'print', status: 'paid' },
    ]);

    const response = await getGuidePdf(guidePdfRequest(), guideContext());

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/pdf');
    expect(response.headers.get('content-disposition')).toContain('bluetooth-connection-help.pdf');
    expect(mocks.renderDocumentPdf).toHaveBeenCalledOnce();
    expect(mocks.loadPdfFonts).toHaveBeenCalledOnce();
  });
});
