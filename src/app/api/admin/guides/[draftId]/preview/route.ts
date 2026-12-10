// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedAdminAccess } from '@/lib/business/admin-access';
import { GuideDraftPreview } from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

function logFailure(error: unknown) {
  console.error(
    'GET /api/admin/guides/[draftId]/preview failed',
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
}

export async function GET(request: Request, context: { params: Promise<{ draftId: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    if (!hasVerifiedAdminAccess(session.user)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }

  const { draftId } = await context.params;
  const slug = new URL(request.url).searchParams.get('slug') ?? '';
  if (slug.length > 100) {
    return NextResponse.json({ error: 'invalid_slug' }, { status: 400 });
  }

  try {
    const draft = await prisma.guideDraft.findFirst({
      where: { id: draftId, status: 'draft' },
      select: { id: true, title: true, body: true },
    });
    if (!draft) return NextResponse.json({ error: 'draft_not_found' }, { status: 404 });

    const publication = slug
      ? await prisma.publishedGuide.findUnique({ where: { slug }, select: { sources: true } })
      : null;

    return NextResponse.json(
      GuideDraftPreview.parse({
        ...draft,
        slug,
        sources: publication?.sources ?? [],
      }),
    );
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
