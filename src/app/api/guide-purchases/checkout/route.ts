// @polsia:user-owned
import 'server-only';
import { NextResponse } from 'next/server';
import { findGuideSummary } from '@/lib/business/guide-access';
import { guideCheckoutLineItem, guideOptionPriceCents } from '@/lib/business/guide-purchase-rules';
import { hasGuidePrintAccess, hasGuideViewAccess } from '@/lib/business/guide-purchases';
import {
  GuidePurchaseCheckoutRequest,
  GuidePurchaseCheckoutResponse,
} from '@/lib/contracts/guide-purchase';
import { prisma } from '@/lib/db';
import { requireAuth, type SessionUser } from '@/lib/require-auth';
import { sameOrigin } from '@/lib/same-origin';
import { siteUrl } from '@/lib/site';
import {
  createCheckoutSession,
  StripeBillingConfigurationError,
  StripeBillingNotEnabledError,
  StripeBillingOnboardingError,
  StripeBillingProductIdentityUnavailableError,
} from '@/lib/stripe-billing/client';

export const dynamic = 'force-dynamic';

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.name + ': ' + error.message : String(error);
}

function resolveOrigin(request: Request): string {
  const origin = request.headers.get('origin');
  if (origin) return origin.replace(/\/+$/, '');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const protocol = request.headers.get('x-forwarded-proto') ?? 'https';
  return host ? protocol + '://' + host : siteUrl;
}

async function signedInUser(request: Request): Promise<SessionUser | Response> {
  try {
    return await requireAuth(request);
  } catch (response) {
    return response as Response;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  const user = await signedInUser(request);
  if (user instanceof Response) return user;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = GuidePurchaseCheckoutRequest.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  }

  const { slug, option } = parsed.data;
  try {
    const guide = await findGuideSummary(slug);
    if (!guide) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    const previousPurchases = await prisma.guidePurchase.findMany({
      where: { userId: user.id, guideSlug: slug, status: 'paid' },
      select: { userId: true, guideSlug: true, option: true, status: true },
    });
    if (option === 'view' && hasGuideViewAccess(previousPurchases, user.id, slug)) {
      return NextResponse.json(
        GuidePurchaseCheckoutResponse.parse({ url: resolveOrigin(request) + '/' + slug }),
      );
    }
    if (option === 'print' && hasGuidePrintAccess(previousPurchases, user.id, slug)) {
      return NextResponse.json(
        GuidePurchaseCheckoutResponse.parse({
          url: resolveOrigin(request) + '/api/guides/' + encodeURIComponent(slug) + '/pdf',
        }),
      );
    }

    const lineItem = guideCheckoutLineItem(slug, guide.title, option);
    const amountCents = guideOptionPriceCents(option);
    const purchase = await prisma.guidePurchase.create({
      data: {
        userId: user.id,
        guideSlug: slug,
        option,
        amountCents,
        expectedCustomerEmail: user.email,
        status: 'pending',
      },
    });
    const origin = resolveOrigin(request);
    const guideUrl = origin + '/' + encodeURIComponent(slug);
    const successUrl =
      origin +
      '/checkout/guide?order_id=' +
      encodeURIComponent(purchase.id) +
      '&session_id={CHECKOUT_SESSION_ID}';
    const cancelUrl = guideUrl + '?checkout=cancelled';
    const session = await createCheckoutSession({
      lineItems: [lineItem],
      successUrl,
      cancelUrl,
      customerEmail: user.email,
      clientReferenceId: purchase.id,
    });

    await prisma.guidePurchase.update({
      where: { id: purchase.id },
      data: { stripeSessionId: session.stripeSessionId },
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    if (error instanceof StripeBillingNotEnabledError) {
      return NextResponse.json({ error: 'payments_not_enabled' }, { status: 503 });
    }
    if (error instanceof StripeBillingOnboardingError) {
      return NextResponse.json({ error: error.code }, { status: 503 });
    }
    if (error instanceof StripeBillingConfigurationError) {
      return NextResponse.json({ error: 'stripe_billing_not_configured' }, { status: 503 });
    }
    if (error instanceof StripeBillingProductIdentityUnavailableError) {
      return NextResponse.json({ error: 'payment_identity_not_available' }, { status: 503 });
    }
    console.error('POST /api/guide-purchases/checkout failed', errorMessage(error));
    return NextResponse.json({ error: 'checkout_failed' }, { status: 502 });
  }
}
