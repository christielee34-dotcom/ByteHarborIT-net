// @polsia:user-owned
import 'server-only';
import { NextResponse } from 'next/server';
import { findGuideContent, findGuideSummary } from '@/lib/business/guide-access';
import { createGuidePreview } from '@/lib/business/guide-preview';
import { hasGuideViewAccess } from '@/lib/business/guide-purchases';
import { GuideContentResponse } from '@/lib/contracts/guide-purchase';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/require-auth';

export const dynamic = 'force-dynamic';

function logAccessCheckFailure(error: unknown) {
  console.error(
    'GET /api/guides/[slug] access check failed',
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
}

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;

  try {
    if (!(await findGuideSummary(slug))) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }

    const guide = await findGuideContent(slug);
    if (!guide) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    let hasAccess = false;
    try {
      const user = await getSessionUser();
      if (user) {
        const purchases = await prisma.guidePurchase.findMany({
          where: { userId: user.id, guideSlug: slug, status: 'paid' },
          select: { userId: true, guideSlug: true, option: true, status: true },
        });
        hasAccess = hasGuideViewAccess(purchases, user.id, slug);
      }
    } catch (error) {
      // A failed session or entitlement read must fail closed to the public preview.
      logAccessCheckFailure(error);
    }

    if (hasAccess) {
      return NextResponse.json(
        GuideContentResponse.parse({ ...guide, isPreview: false, lockedLineCount: 0 }),
        { headers: { 'cache-control': 'private, no-store' } },
      );
    }

    const preview = createGuidePreview(guide.body);
    return NextResponse.json(
      GuideContentResponse.parse({
        ...guide,
        body: preview.body,
        sources:
          slug === 'iphone-wont-charge' ||
          slug === 'bluetooth-connection-help' ||
          slug === 'macbook-overheating' ||
          slug === 'macbook-camera-not-working' ||
          slug === 'macbook-keyboard-trackpad-not-responding' ||
          slug === 'macbook-startup-wifi-troubleshooting' ||
          slug === 'samsung-galaxy-apps-freeze-or-close-unexpectedly' ||
          slug === 'iphone-startup-connectivity-troubleshooting' ||
          slug === 'ipad-startup-connectivity-troubleshooting'
            ? guide.sources
            : [],
        checklist: slug === 'wifi-help' ? guide.checklist : undefined,
        isPreview: true,
        lockedLineCount: preview.lockedLineCount,
      }),
      { headers: { 'cache-control': 'private, no-store' } },
    );
  } catch (error) {
    console.error(
      'GET /api/guides/[slug] failed',
      error instanceof Error ? `${error.name}: ${error.message}` : String(error),
    );
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
