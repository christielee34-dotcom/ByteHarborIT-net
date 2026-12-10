// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedOwnerAccess } from '@/lib/business/admin-access';
import {
  SupportRequestInternalNote,
  SupportRequestInternalNoteUpdate,
} from '@/lib/contracts/support-request';
import { prisma } from '@/lib/db';
import { env } from '@/lib/env';
import { sameOrigin } from '@/lib/same-origin';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ requestId: string }> };

async function ownerDenial(method: 'PUT'): Promise<NextResponse | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    if (!hasVerifiedOwnerAccess(session.user, env.POLSIA_OWNER_EMAIL)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    return null;
  } catch (error) {
    console.error(
      `${method} /api/requests/[requestId]/note failed`,
      error instanceof Error ? `${error.name}: ${error.message}` : String(error),
    );
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  const denied = await ownerDenial('PUT');
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = SupportRequestInternalNoteUpdate.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_note' }, { status: 400 });
  }

  try {
    const { requestId } = await params;
    const updated = await prisma.supportRequest.updateMany({
      where: { id: requestId },
      data: { internalNote: parsed.data.note === '' ? null : parsed.data.note },
    });
    if (updated.count === 0) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    const row = await prisma.supportRequest.findUnique({
      where: { id: requestId },
      select: { id: true, internalNote: true },
    });
    if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    return NextResponse.json(
      SupportRequestInternalNote.parse({ requestId: row.id, note: row.internalNote }),
    );
  } catch (error) {
    console.error(
      'PUT /api/requests/[requestId]/note failed',
      error instanceof Error ? `${error.name}: ${error.message}` : String(error),
    );
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
