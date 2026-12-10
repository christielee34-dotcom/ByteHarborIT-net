// @polsia:user-owned
import 'server-only';
import { NextResponse } from 'next/server';
import { findGuideSummary } from '@/lib/business/guide-access';
import { hasGuidePrintAccess, hasGuideViewAccess } from '@/lib/business/guide-purchases';
import { GuideEntitlement } from '@/lib/contracts/guide-purchase';
import { prisma } from '@/lib/db';
import { requireAuth, type SessionUser } from '@/lib/require-auth';

export const dynamic = 'force-dynamic';

function logFailure(error: unknown) {
  console.error(
    'GET /api/guide-purchases/[slug] failed',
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
    return NextResponse.json(
      GuideEntitlement.parse({
        viewAccess: hasGuideViewAccess(purchases, user.id, slug),
        printAccess: hasGuidePrintAccess(purchases, user.id, slug),
      }),
      { headers: { 'cache-control': 'no-store' } },
    );
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
