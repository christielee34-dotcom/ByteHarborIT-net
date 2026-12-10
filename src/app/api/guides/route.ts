// @polsia:user-owned
import 'server-only';
import { NextResponse } from 'next/server';
import { PublishedGuideDirectory } from '@/lib/contracts/published-guide';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rows = await prisma.publishedGuide.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: 'desc' },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        audience: true,
        publishedAt: true,
      },
    });
    const items = rows.map((row) => ({ ...row, publishedAt: row.publishedAt.toISOString() }));
    return NextResponse.json(PublishedGuideDirectory.parse({ items }));
  } catch (error) {
    console.error(
      'GET /api/guides failed',
      error instanceof Error ? `${error.name}: ${error.message}` : String(error),
    );
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
