// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedAdminAccess } from '@/lib/business/admin-access';
import { PublishedGuideStatus } from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';
import { sameOrigin } from '@/lib/same-origin';

export const dynamic = 'force-dynamic';

function logFailure(error: unknown) {
  console.error(
    'POST /api/admin/published-guides/[id]/withdraw failed',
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

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  const denied = await adminDenial();
  if (denied) return denied;

  const { id } = await context.params;

  try {
    const guide = await prisma.publishedGuide.findUnique({ where: { id } });
    if (!guide) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    if (!guide.isPublished) {
      return NextResponse.json({ error: 'not_published' }, { status: 409 });
    }

    const updatedAt = new Date();
    const changed = await prisma.publishedGuide.updateMany({
      where: { id, isPublished: true },
      data: { isPublished: false, updatedAt },
    });
    if (changed.count === 0) {
      return NextResponse.json({ error: 'not_published' }, { status: 409 });
    }

    return NextResponse.json(PublishedGuideStatus.parse({ id, isPublished: false }));
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
