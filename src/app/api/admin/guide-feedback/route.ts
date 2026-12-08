// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedAdminAccess } from '@/lib/business/admin-access';
import { listPublicGuideSummaries } from '@/lib/business/guide-access';
import { GuideFeedbackAdminList } from '@/lib/contracts/guide-feedback';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

function logFailure(error: unknown) {
  console.error(
    'GET /api/admin/guide-feedback failed',
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
}

async function adminDenial(): Promise<NextResponse | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    if (!hasVerifiedAdminAccess(session.user)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    return null;
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET() {
  const denied = await adminDenial();
  if (denied) return denied;

  try {
    const guides = await listPublicGuideSummaries();
    const totals = await prisma.guideFeedbackAggregate.findMany({
      where: { guideSlug: { in: guides.map((guide) => guide.slug) } },
      select: { guideSlug: true, helpfulCount: true, notHelpfulCount: true },
    });
    const totalsBySlug = new Map(totals.map((entry) => [entry.guideSlug, entry]));
    const items = guides.map((guide) => {
      const aggregate = totalsBySlug.get(guide.slug);
      return {
        guideSlug: guide.slug,
        title: guide.title,
        helpfulCount: aggregate?.helpfulCount ?? 0,
        notHelpfulCount: aggregate?.notHelpfulCount ?? 0,
      };
    });

    return NextResponse.json(GuideFeedbackAdminList.parse({ items }));
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
