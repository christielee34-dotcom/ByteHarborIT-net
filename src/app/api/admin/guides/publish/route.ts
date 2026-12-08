// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedAdminAccess } from '@/lib/business/admin-access';
import {
  PublishedGuideItem,
  PublishedGuideUpsert,
  PublishGuideDraft,
} from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';
import { sameOrigin } from '@/lib/same-origin';

export const dynamic = 'force-dynamic';

function logFailure(error: unknown) {
  console.error(
    'POST /api/admin/guides/publish failed',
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

function toPublishedGuide(row: {
  id: string;
  slug: string;
  title: string;
  description: string;
  audience: string;
  body: string;
  sources: unknown;
  publishedAt: Date;
  updatedAt: Date;
}) {
  return PublishedGuideItem.parse({
    ...row,
    publishedAt: row.publishedAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  const denied = await adminDenial();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = PublishGuideDraft.safeParse(body);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
      const message = messages?.[0];
      if (message) errors[field] = message;
    }
    return NextResponse.json({ errors }, { status: 400 });
  }

  try {
    const draft = await prisma.guideDraft.findFirst({
      where: { id: parsed.data.draftId, status: 'draft' },
    });
    if (!draft) return NextResponse.json({ error: 'draft_not_found' }, { status: 404 });

    const existingSlug = parsed.data.publishedSlug ?? parsed.data.slug;
    const existing = await prisma.publishedGuide.findUnique({
      where: { slug: existingSlug },
      select: { sources: true, updatedAt: true },
    });
    if (
      (existing && parsed.data.publishedUpdatedAt !== existing.updatedAt.toISOString()) ||
      (!existing && (parsed.data.publishedSlug || parsed.data.publishedUpdatedAt))
    ) {
      return NextResponse.json({ error: 'publication_changed' }, { status: 409 });
    }

    const publication = PublishedGuideUpsert.safeParse({
      slug: parsed.data.slug,
      title: draft.title,
      description: parsed.data.description,
      audience: parsed.data.audience,
      body: draft.body,
      sources: parsed.data.sources ?? existing?.sources ?? [],
    });
    if (!publication.success) {
      const errors: Record<string, string> = {};
      for (const [field, messages] of Object.entries(publication.error.flatten().fieldErrors)) {
        const message = messages?.[0];
        if (message) errors[field] = message;
      }
      return NextResponse.json({ errors }, { status: 400 });
    }

    if (existing) {
      const updated = await prisma.publishedGuide.updateMany({
        where: { slug: existingSlug, updatedAt: existing.updatedAt },
        data: { ...publication.data, isPublished: true },
      });
      if (updated.count === 0) {
        return NextResponse.json({ error: 'publication_changed' }, { status: 409 });
      }
      const row = await prisma.publishedGuide.findUnique({
        where: { slug: publication.data.slug },
      });
      if (!row) return NextResponse.json({ error: 'publication_not_found' }, { status: 404 });
      return NextResponse.json(toPublishedGuide(row));
    }

    const row = await prisma.publishedGuide.upsert({
      where: { slug: publication.data.slug },
      create: { ...publication.data, isPublished: true },
      update: {},
    });
    return NextResponse.json(toPublishedGuide(row));
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
