// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedOwnerAccess } from '@/lib/business/admin-access';
import {
  SupportRequestFollowUpDate,
  SupportRequestFollowUpUpdate,
} from '@/lib/contracts/support-request';
import { prisma } from '@/lib/db';
import { env } from '@/lib/env';
import { sameOrigin } from '@/lib/same-origin';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ requestId: string }> };

function logFailure(error: unknown) {
  console.error(
    'PATCH /api/requests/[requestId]/follow-up failed',
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    if (!hasVerifiedOwnerAccess(session.user, env.POLSIA_OWNER_EMAIL)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = SupportRequestFollowUpUpdate.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_follow_up_due_date' }, { status: 400 });
  }

  try {
    const { requestId } = await params;
    const updated = await prisma.supportRequest.updateMany({
      where: { id: requestId },
      data: { followUpDueDate: parsed.data.followUpDueDate },
    });
    if (updated.count === 0) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    const row = await prisma.supportRequest.findUnique({
      where: { id: requestId },
      select: { id: true, followUpDueDate: true },
    });
    if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    return NextResponse.json(
      SupportRequestFollowUpDate.parse({
        requestId: row.id,
        followUpDueDate: row.followUpDueDate,
      }),
    );
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
