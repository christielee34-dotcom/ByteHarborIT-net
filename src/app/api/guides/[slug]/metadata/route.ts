// @polsia:user-owned
import 'server-only';
import { NextResponse } from 'next/server';
import { PublicGuideMetadata } from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;

  try {
    const guide = await prisma.publishedGuide.findFirst({
      where: { slug, isPublished: true },
      select: { title: true, description: true },
    });
    if (!guide) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    return NextResponse.json(PublicGuideMetadata.parse(guide), {
      headers: { 'cache-control': 'no-store' },
    });
  } catch (error) {
    console.error(
      'GET /api/guides/[slug]/metadata failed',
      error instanceof Error ? `${error.name}: ${error.message}` : String(error),
    );
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
