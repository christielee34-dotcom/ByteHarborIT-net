// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedAdminAccess } from '@/lib/business/admin-access';
import {
  GuideDraftCreate,
  GuideDraftItem,
  GuideDraftList,
  GuideDraftUpdate,
} from '@/lib/contracts/guide-draft';
import { prisma } from '@/lib/db';
import { sameOrigin } from '@/lib/same-origin';

export const dynamic = 'force-dynamic';

function logFailure(method: 'GET' | 'POST' | 'PATCH', error: unknown) {
  console.error(
    `${method} /api/admin/guides failed`,
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
}

async function adminDenial(method: 'GET' | 'POST' | 'PATCH'): Promise<NextResponse | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    if (!hasVerifiedAdminAccess(session.user)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    return null;
  } catch (error) {
    logFailure(method, error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET() {
  const denied = await adminDenial('GET');
  if (denied) return denied;

  try {
    const rows = await prisma.guideDraft.findMany({ orderBy: { createdAt: 'desc' } });
    const items = rows.map((row) =>
      GuideDraftItem.parse({
        ...row,
        createdAt: row.createdAt.toISOString(),
      }),
    );
    return NextResponse.json(GuideDraftList.parse({ items }));
  } catch (error) {
    logFailure('GET', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  const denied = await adminDenial('POST');
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = GuideDraftCreate.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const errors: Record<string, string> = {};
    for (const [field, messages] of Object.entries(fieldErrors)) {
      const message = messages?.[0];
      if (message) errors[field] = message;
    }
    return NextResponse.json({ errors }, { status: 400 });
  }

  try {
    const row = await prisma.guideDraft.create({
      data: { ...parsed.data, status: 'draft' },
    });
    const item = GuideDraftItem.parse({ ...row, createdAt: row.createdAt.toISOString() });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    logFailure('POST', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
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

  const parsed = GuideDraftUpdate.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const errors: Record<string, string> = {};
    for (const [field, messages] of Object.entries(fieldErrors)) {
      const message = messages?.[0];
      if (message) errors[field] = message;
    }
    return NextResponse.json({ errors }, { status: 400 });
  }

  try {
    const { id, title, body: guideBody } = parsed.data;
    const updated = await prisma.guideDraft.updateMany({
      where: { id, status: 'draft' },
      data: { title, body: guideBody },
    });
    if (updated.count === 0) {
      return NextResponse.json({ error: 'draft_not_found' }, { status: 404 });
    }

    const row = await prisma.guideDraft.findUnique({ where: { id } });
    if (!row || row.status !== 'draft') {
      return NextResponse.json({ error: 'draft_not_found' }, { status: 404 });
    }

    const item = GuideDraftItem.parse({ ...row, createdAt: row.createdAt.toISOString() });
    return NextResponse.json(item);
  } catch (error) {
    logFailure('PATCH', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
