// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedOwnerAccess } from '@/lib/business/admin-access';
import { SupportRequestDetail, SupportRequestStatusUpdate } from '@/lib/contracts/support-request';
import { prisma } from '@/lib/db';
import { env } from '@/lib/env';
import { sameOrigin } from '@/lib/same-origin';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ requestId: string }> };

function asDetail(row: Awaited<ReturnType<typeof prisma.supportRequest.findUnique>>) {
  if (!row) return null;
  return SupportRequestDetail.parse({
    ...row,
    createdAt: row.createdAt.toISOString(),
    completedAt: row.completedAt?.toISOString() ?? null,
    ownerNotifiedAt: row.ownerNotifiedAt?.toISOString() ?? null,
  });
}

function logFailure(method: string, error: unknown) {
  console.error(
    `${method} /api/requests/[requestId] failed`,
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
}

async function adminDenial(method: 'GET' | 'PATCH'): Promise<NextResponse | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    if (!hasVerifiedOwnerAccess(session.user, env.POLSIA_OWNER_EMAIL)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    return null;
  } catch (error) {
    logFailure(method, error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(_request: Request, { params }: RouteContext) {
  const denied = await adminDenial('GET');
  if (denied) return denied;

  try {
    const { requestId } = await params;
    const row = await prisma.supportRequest.findUnique({ where: { id: requestId } });
    if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    return NextResponse.json(asDetail(row));
  } catch (error) {
    logFailure('GET', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  const denied = await adminDenial('PATCH');
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = SupportRequestStatusUpdate.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_status' }, { status: 400 });
  }

  try {
    const { requestId } = await params;
    const updated = await prisma.supportRequest.updateMany({
      where: { id: requestId, status: { not: 'completed' } },
      data: { status: parsed.data.status },
    });
    if (updated.count === 0) {
      const existing = await prisma.supportRequest.findUnique({ where: { id: requestId } });
      if (!existing) return NextResponse.json({ error: 'not_found' }, { status: 404 });
      return NextResponse.json({ error: 'already_completed' }, { status: 409 });
    }

    const row = await prisma.supportRequest.findUnique({ where: { id: requestId } });
    if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    return NextResponse.json(asDetail(row));
  } catch (error) {
    logFailure('PATCH', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
