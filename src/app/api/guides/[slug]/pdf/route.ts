// @polsia:user-owned
import 'server-only';
import { NextResponse } from 'next/server';
import { findGuideContent, findGuideSummary } from '@/lib/business/guide-access';
import { buildGuidePdfSpec } from '@/lib/business/guide-pdf';
import { hasGuidePrintAccess } from '@/lib/business/guide-purchases';
import { prisma } from '@/lib/db';
import {
  PdfImageError,
  PdfLayoutError,
  PdfTooLargeError,
  renderDocumentPdf,
  UnsupportedPdfCharacterError,
} from '@/lib/pdf/client';
import { loadPdfFonts } from '@/lib/pdf/font-config';
import { blockDocumentSpecSchema } from '@/lib/pdf/schema';
import { requireAuth, type SessionUser } from '@/lib/require-auth';

export const dynamic = 'force-dynamic';

function logFailure(error: unknown) {
  console.error(
    'GET /api/guides/[slug]/pdf failed',
    error instanceof Error ? error.name + ': ' + error.message : String(error),
  );
}

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  let user: SessionUser;
  try {
    user = await requireAuth(request);
  } catch (response) {
    return response as Response;
  }

  const { slug } = await context.params;
  try {
    if (!(await findGuideSummary(slug))) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }
    const purchases = await prisma.guidePurchase.findMany({
      where: { userId: user.id, guideSlug: slug, status: 'paid' },
      select: { userId: true, guideSlug: true, option: true, status: true },
    });
    if (!hasGuidePrintAccess(purchases, user.id, slug)) {
      return NextResponse.json({ error: 'print_purchase_required' }, { status: 403 });
    }

    const guide = await findGuideContent(slug);
    if (!guide) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    const parsed = blockDocumentSpecSchema.safeParse(buildGuidePdfSpec(guide));
    if (!parsed.success) {
      return NextResponse.json({ error: 'invalid_document_spec' }, { status: 500 });
    }

    const bytes = await renderDocumentPdf(parsed.data, { fonts: await loadPdfFonts() });
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        'content-type': 'application/pdf',
        'content-disposition': 'attachment; filename="' + slug + '.pdf"',
        'cache-control': 'private, no-store',
      },
    });
  } catch (error) {
    if (error instanceof PdfTooLargeError) {
      return NextResponse.json({ error: 'pdf_too_large', message: error.message }, { status: 413 });
    }
    if (error instanceof UnsupportedPdfCharacterError) {
      return NextResponse.json(
        { error: 'unsupported_pdf_character', codePoint: error.codePoint, message: error.message },
        { status: 422 },
      );
    }
    if (error instanceof PdfLayoutError) {
      return NextResponse.json(
        { error: 'pdf_layout_invalid', message: error.message },
        { status: 400 },
      );
    }
    if (error instanceof PdfImageError) {
      return NextResponse.json(
        { error: 'pdf_image_invalid', message: error.message },
        { status: 400 },
      );
    }
    logFailure(error);
    return NextResponse.json({ error: 'pdf_generation_failed' }, { status: 500 });
  }
}
