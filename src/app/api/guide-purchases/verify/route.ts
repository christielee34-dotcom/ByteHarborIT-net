// @polsia:user-owned
import 'server-only';
import { NextResponse } from 'next/server';
import {
  guideBuyerEmailMatches,
  guideCheckoutOrderMatches,
  guideOptionPriceCents,
  resolveGuidePaymentState,
} from '@/lib/business/guide-purchase-rules';
import { GuidePurchaseOption, GuidePurchaseVerification } from '@/lib/contracts/guide-purchase';
import { prisma } from '@/lib/db';
import { requireAuth, type SessionUser } from '@/lib/require-auth';
import {
  StripeBillingConfigurationError,
  verifyCheckoutSession,
} from '@/lib/stripe-billing/client';

export const dynamic = 'force-dynamic';

function logFailure(error: unknown) {
  console.error(
    'GET /api/guide-purchases/verify failed',
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
}

export async function GET(request: Request) {
  let user: SessionUser;
  try {
    user = await requireAuth(request);
  } catch (response) {
    return response as Response;
  }

  const orderId = new URL(request.url).searchParams.get('order_id');
  if (!orderId) return NextResponse.json({ error: 'invalid_order' }, { status: 400 });

  try {
    const purchase = await prisma.guidePurchase.findFirst({
      where: { id: orderId, userId: user.id },
      select: {
        id: true,
        userId: true,
        guideSlug: true,
        option: true,
        amountCents: true,
        expectedCustomerEmail: true,
        status: true,
        stripeSessionId: true,
      },
    });
    const option = purchase ? GuidePurchaseOption.safeParse(purchase.option) : null;
    if (!purchase || !option?.success) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }
    if (purchase.status === 'paid') {
      return NextResponse.json(
        GuidePurchaseVerification.parse({
          state: 'paid',
          slug: purchase.guideSlug,
          option: option.data,
        }),
        { headers: { 'cache-control': 'no-store' } },
      );
    }
    if (purchase.status === 'failed') {
      return NextResponse.json(
        GuidePurchaseVerification.parse({
          state: 'failed',
          slug: purchase.guideSlug,
          option: option.data,
        }),
        { headers: { 'cache-control': 'no-store' } },
      );
    }
    if (!purchase.stripeSessionId) {
      return NextResponse.json(
        GuidePurchaseVerification.parse({
          state: 'failed',
          slug: purchase.guideSlug,
          option: option.data,
        }),
        { headers: { 'cache-control': 'no-store' } },
      );
    }

    const verification = await verifyCheckoutSession({ sessionId: purchase.stripeSessionId });
    const expectedAmountCents = guideOptionPriceCents(option.data);
    const state =
      purchase.amountCents !== expectedAmountCents
        ? 'amount_mismatch'
        : !verification.verified
          ? 'pending'
          : !guideBuyerEmailMatches(
                purchase.expectedCustomerEmail,
                verification.payment?.customer_email,
              ) ||
              !guideCheckoutOrderMatches(
                verification.order,
                purchase.id,
                purchase.guideSlug,
                option.data,
              )
            ? 'identity_mismatch'
            : resolveGuidePaymentState(
                true,
                verification.payment?.gross_amount_usd,
                expectedAmountCents,
              );
    if (state === 'paid') {
      await prisma.guidePurchase.updateMany({
        where: { id: purchase.id, userId: user.id, status: 'pending' },
        data: { status: 'paid', paidAt: new Date() },
      });
    } else if (state === 'amount_mismatch' || state === 'identity_mismatch') {
      await prisma.guidePurchase.updateMany({
        where: { id: purchase.id, userId: user.id, status: 'pending' },
        data: { status: 'failed' },
      });
    }

    return NextResponse.json(
      GuidePurchaseVerification.parse({ state, slug: purchase.guideSlug, option: option.data }),
      { headers: { 'cache-control': 'no-store' } },
    );
  } catch (error) {
    if (error instanceof StripeBillingConfigurationError) {
      return NextResponse.json({ error: 'stripe_billing_not_configured' }, { status: 503 });
    }
    logFailure(error);
    return NextResponse.json({ error: 'payment_verification_failed' }, { status: 502 });
  }
}
