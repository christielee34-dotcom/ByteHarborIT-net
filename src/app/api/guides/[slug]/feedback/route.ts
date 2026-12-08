// @polsia:user-owned
import 'server-only';
import { NextResponse } from 'next/server';
import { findGuideSummary } from '@/lib/business/guide-access';
import {
  GuideFeedbackVoteRequest,
  GuideFeedbackVoteResponse,
} from '@/lib/contracts/guide-feedback';
import { prisma } from '@/lib/db';
import { sameOrigin } from '@/lib/same-origin';

export const dynamic = 'force-dynamic';

function logFailure(error: unknown) {
  console.error(
    'POST /api/guides/[slug]/feedback failed',
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
}

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_vote' }, { status: 400 });
  }

  const parsed = GuideFeedbackVoteRequest.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_vote' }, { status: 400 });
  }

  const { slug } = await context.params;

  try {
    const guide = await findGuideSummary(slug);
    if (!guide) return NextResponse.json({ error: 'guide_not_found' }, { status: 404 });

    const helpful = parsed.data.vote === 'yes';
    await prisma.guideFeedbackAggregate.upsert({
      where: { guideSlug: slug },
      create: {
        guideSlug: slug,
        helpfulCount: helpful ? 1 : 0,
        notHelpfulCount: helpful ? 0 : 1,
      },
      update: helpful ? { helpfulCount: { increment: 1 } } : { notHelpfulCount: { increment: 1 } },
    });

    return NextResponse.json(GuideFeedbackVoteResponse.parse({ accepted: true }));
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
