// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedAdminAccess } from '@/lib/business/admin-access';
import {
  PublishedGuideAdminItem,
  PublishedGuideList,
  PublishedGuideUpsert,
} from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';
import { sameOrigin } from '@/lib/same-origin';

export const dynamic = 'force-dynamic';

function logFailure(method: 'GET' | 'POST', error: unknown) {
  console.error(
    `${method} /api/admin/published-guides failed`,
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
}

async function adminDenial(method: 'GET' | 'POST'): Promise<NextResponse | null> {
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

function toPublishedGuide(row: {
  id: string;
  slug: string;
  title: string;
  description: string;
  audience: string;
  body: string;
  sources: unknown;
  isPublished: boolean;
  publishedAt: Date;
  updatedAt: Date;
}) {
  return PublishedGuideAdminItem.parse({
    ...row,
    publishedAt: row.publishedAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export async function GET() {
  const denied = await adminDenial('GET');
  if (denied) return denied;

  try {
    const rows = await prisma.publishedGuide.findMany({ orderBy: { updatedAt: 'desc' } });
    return NextResponse.json(PublishedGuideList.parse({ items: rows.map(toPublishedGuide) }));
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

  const parsed = PublishedGuideUpsert.safeParse(body);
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
    const row = await prisma.publishedGuide.upsert({
      where: { slug: parsed.data.slug },
      create: parsed.data,
      update: parsed.data,
    });
    return NextResponse.json(toPublishedGuide(row));
  } catch (error) {
    logFailure('POST', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
