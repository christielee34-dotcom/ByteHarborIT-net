// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedOwnerAccess } from '@/lib/business/admin-access';
import { createSupportRequest } from '@/lib/business/create-support-request';
import {
  SupportRequestAdminQueue,
  SupportRequestCreated,
  SupportRequestItem,
} from '@/lib/contracts/support-request';
import { prisma } from '@/lib/db';
import { sendEmail } from '@/lib/email/send';
import { env } from '@/lib/env';
import { sameOrigin } from '@/lib/same-origin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  if (!hasVerifiedOwnerAccess(session.user, env.POLSIA_OWNER_EMAIL)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  try {
    const rows = await prisma.supportRequest.findMany({ orderBy: { createdAt: 'desc' } });
    const requests = rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      ownerNotifiedAt: row.ownerNotifiedAt?.toISOString() ?? null,
    }));
    return NextResponse.json(SupportRequestAdminQueue.parse({ requests }));
  } catch (error) {
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    process.stderr.write(`GET /api/requests failed ${detail}\n`);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const result = await createSupportRequest(body, {
      ownerEmail: env.POLSIA_OWNER_EMAIL,
      additionalOwnerEmail: 'contact@byteharborit.net',
      adminBaseUrl: env.NEXT_PUBLIC_APP_URL,
      sendEmail,
      markOwnerNotified: async (requestId) => {
        await prisma.supportRequest.update({
          where: { id: requestId },
          data: { ownerNotifiedAt: new Date() },
        });
      },
      save: async (data) => {
        const row = await prisma.supportRequest.create({ data });
        return SupportRequestItem.parse({ ...row, createdAt: row.createdAt.toISOString() });
      },
    });
    if (result.kind === 'invalid') {
      return NextResponse.json({ errors: result.errors }, { status: 400 });
    }
    return NextResponse.json(SupportRequestCreated.parse(result.request), { status: 201 });
  } catch (error) {
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    process.stderr.write(`POST /api/requests failed ${detail}\n`);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
