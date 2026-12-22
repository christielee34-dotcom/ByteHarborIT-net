// @polsia:user-owned
import 'server-only';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hasVerifiedOwnerAccess } from '@/lib/business/admin-access';
import {
  ensureSupportRequestPaymentLink,
  SUPPORT_REQUEST_CONSULTING_FEE_USD,
} from '@/lib/business/support-request-payment-link';
import { SupportRequestDetail } from '@/lib/contracts/support-request';
import { prisma } from '@/lib/db';
import { env } from '@/lib/env';
import { sameOrigin } from '@/lib/same-origin';
import {
  createCheckoutSession,
  StripeBillingConfigurationError,
  StripeBillingNotEnabledError,
  StripeBillingOnboardingError,
} from '@/lib/stripe-billing/client';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ requestId: string }> };

function logFailure(error: unknown) {
  console.error(
    'POST /api/requests/[requestId]/complete failed',
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
}

function asDetail(row: NonNullable<Awaited<ReturnType<typeof findRequest>>>) {
  return SupportRequestDetail.parse({
    ...row,
    createdAt: row.createdAt.toISOString(),
    completedAt: row.completedAt?.toISOString() ?? null,
    ownerNotifiedAt: row.ownerNotifiedAt?.toISOString() ?? null,
  });
}

async function findRequest(requestId: string) {
  return prisma.supportRequest.findUnique({ where: { id: requestId } });
}

async function ownerDenial(): Promise<NextResponse | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    if (!hasVerifiedOwnerAccess(session.user, env.POLSIA_OWNER_EMAIL)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    return null;
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  const denied = await ownerDenial();
  if (denied) return denied;

  try {
    const { requestId } = await params;
    let row = await findRequest(requestId);
    if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    if (row.status !== 'completed') {
      await prisma.supportRequest.updateMany({
        where: { id: requestId, status: { in: ['new', 'contacted'] } },
        data: { status: 'completed', completedAt: new Date() },
      });
      row = await findRequest(requestId);
      if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });
      if (row.status !== 'completed') {
        return NextResponse.json({ error: 'invalid_request_status' }, { status: 409 });
      }
    }

    const result = await ensureSupportRequestPaymentLink(requestId, {
      find: async (id) => {
        const paymentState = await prisma.supportRequest.findUnique({
          where: { id },
          select: {
            id: true,
            requesterEmail: true,
            status: true,
            paymentLinkStatus: true,
            paymentLinkUrl: true,
          },
        });
        return paymentState;
      },
      claim: async (id) => {
        const claim = await prisma.supportRequest.updateMany({
          where: {
            id,
            status: 'completed',
            paymentLinkStatus: null,
            paymentLinkUrl: null,
          },
          data: { paymentLinkStatus: 'creating' },
        });
        return claim.count === 1;
      },
      createCheckout: async (consultation) => {
        const session = await createCheckoutSession({
          amountUsd: SUPPORT_REQUEST_CONSULTING_FEE_USD,
          name: 'IT consulting service',
          description: 'Flat consulting fee due at the end of service.',
          customerEmail: consultation.requesterEmail,
          clientReferenceId: consultation.id,
          metadata: { supportRequestId: consultation.id },
          successUrl: new URL(
            '/it-consulting?payment=complete',
            env.NEXT_PUBLIC_APP_URL,
          ).toString(),
          cancelUrl: new URL('/it-consulting', env.NEXT_PUBLIC_APP_URL).toString(),
        });
        return session;
      },
      save: async (id, session) => {
        const saved = await prisma.supportRequest.updateMany({
          where: {
            id,
            status: 'completed',
            paymentLinkStatus: 'creating',
            paymentLinkUrl: null,
          },
          data: {
            paymentLinkStatus: 'ready',
            paymentLinkUrl: session.url,
            stripeCheckoutSessionId: session.stripeSessionId,
          },
        });
        if (saved.count !== 1) throw new Error('The payment link could not be persisted.');
      },
      release: async (id) => {
        await prisma.supportRequest.updateMany({
          where: { id, paymentLinkStatus: 'creating' },
          data: { paymentLinkStatus: null },
        });
      },
      markUnknown: async (id) => {
        await prisma.supportRequest.updateMany({
          where: { id, paymentLinkStatus: 'creating' },
          data: { paymentLinkStatus: 'unknown' },
        });
      },
      isDefiniteFailure: (error) =>
        error instanceof StripeBillingConfigurationError ||
        error instanceof StripeBillingNotEnabledError ||
        error instanceof StripeBillingOnboardingError,
    });

    if (result.kind === 'not_found')
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    if (result.kind === 'not_completed') {
      return NextResponse.json({ error: 'not_completed' }, { status: 409 });
    }
    if (result.kind === 'failed') {
      return NextResponse.json({ error: 'payments_unavailable' }, { status: 503 });
    }
    if (result.kind === 'unknown') {
      if (result.error) logFailure(result.error);
      return NextResponse.json({ error: 'payment_link_unconfirmed' }, { status: 502 });
    }

    row = await findRequest(requestId);
    if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json(asDetail(row), { status: result.kind === 'pending' ? 202 : 200 });
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
