import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  session: { value: { id: 'buyer-a', email: 'buyer@example.test' } as { id: string; email: string } | null },
  findGuideSummary: vi.fn(),
  findMany: vi.fn(),
  createPurchase: vi.fn(),
  updatePurchase: vi.fn(),
  findPurchase: vi.fn(),
  updateManyPurchases: vi.fn(),
  createCheckoutSession: vi.fn(),
  verifyCheckoutSession: vi.fn(),
  sameOrigin: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => (mocks.session.value ? { user: mocks.session.value } : null) } },
}));
vi.mock('@/lib/same-origin', () => ({ sameOrigin: mocks.sameOrigin }));
vi.mock('@/lib/db', () => ({
  prisma: {
    guidePurchase: {
      findMany: mocks.findMany,
      create: mocks.createPurchase,
      update: mocks.updatePurchase,
      findFirst: mocks.findPurchase,
      updateMany: mocks.updateManyPurchases,
    },
  },
}));
vi.mock('@/lib/business/guide-access', () => ({
  findGuideSummary: mocks.findGuideSummary,
}));
vi.mock('@/lib/stripe-billing/client', () => ({
  createCheckoutSession: mocks.createCheckoutSession,
  verifyCheckoutSession: mocks.verifyCheckoutSession,
  StripeBillingConfigurationError: class StripeBillingConfigurationError extends Error {},
  StripeBillingNotEnabledError: class StripeBillingNotEnabledError extends Error {},
  StripeBillingOnboardingError: class StripeBillingOnboardingError extends Error {
    code = 'stripe_not_onboarded';
  },
  StripeBillingProductIdentityUnavailableError: class StripeBillingProductIdentityUnavailableError extends Error {},
}));

import { POST as createGuideCheckout } from '@/app/api/guide-purchases/checkout/route';
import { GET as verifyGuideCheckout } from '@/app/api/guide-purchases/verify/route';
import { guideOptionProductKey } from '@/lib/business/guide-purchase-rules';
import { StripeBillingProductIdentityUnavailableError } from '@/lib/stripe-billing/client';

const guide = {
  slug: 'bluetooth-connection-help',
  title: 'Safe Bluetooth Connection Troubleshooting Guide for US Individuals and Small Businesses',
  description: 'Ordered, low-risk Bluetooth connection checks.',
  audience: 'US individuals and small businesses with Bluetooth connection problems',
};

function checkoutRequest(option: 'view' | 'print') {
  return new Request('http://localhost:3000/api/guide-purchases/checkout', {
    method: 'POST',
    headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
    body: JSON.stringify({ slug: guide.slug, option, amountUsd: 0.01 }),
  });
}

function verifyRequest() {
  return new Request('http://localhost:3000/api/guide-purchases/verify?order_id=purchase-a');
}

function verifiedOrder(
  option: 'view' | 'print' = 'view',
  overrides: { referenceId?: string; productKey?: string } = {},
) {
  const amountCents = option === 'view' ? 99 : 199;
  return {
    checkout_id: 'cs_test_saved-session',
    mode: 'payment',
    client_reference_id: overrides.referenceId ?? 'purchase-a',
    metadata: {},
    stripe_customer_id: null,
    stripe_subscription_id: null,
    items: [
      {
        position: 0,
        product_key: overrides.productKey ?? guideOptionProductKey(guide.slug, option),
        name: guide.title + (option === 'view' ? ' — View access' : ' — Print access'),
        quantity: 1,
        unit_amount_minor: amountCents,
        currency: 'usd',
        interval: null,
      },
    ],
  };
}

const pendingPurchase = {
  id: 'purchase-a',
  userId: 'buyer-a',
  guideSlug: guide.slug,
  option: 'view',
  amountCents: 99,
  expectedCustomerEmail: 'buyer@example.test',
  status: 'pending',
  stripeSessionId: 'cs_test_saved-session',
};

beforeEach(() => {
  mocks.session.value = { id: 'buyer-a', email: 'buyer@example.test' };
  mocks.sameOrigin.mockReset().mockReturnValue(true);
  mocks.findGuideSummary.mockReset().mockResolvedValue(guide);
  mocks.findMany.mockReset().mockResolvedValue([]);
  mocks.createPurchase.mockReset().mockResolvedValue({ id: 'purchase-a' });
  mocks.updatePurchase.mockReset().mockResolvedValue({});
  mocks.findPurchase.mockReset().mockResolvedValue(pendingPurchase);
  mocks.updateManyPurchases.mockReset().mockResolvedValue({ count: 1 });
  mocks.createCheckoutSession.mockReset().mockResolvedValue({
    stripeSessionId: 'cs_test_saved-session',
    url: 'https://checkout.stripe.com/session',
  });
  mocks.verifyCheckoutSession.mockReset().mockResolvedValue({
    verified: false,
  });
});

describe('guide purchase checkout API', () => {
  it('rejects a cross-origin checkout before creating an order or contacting hosted checkout', async () => {
    mocks.sameOrigin.mockReturnValue(false);

    const response = await createGuideCheckout(checkoutRequest('view'));

    expect(response.status).toBe(403);
    expect(mocks.createPurchase).not.toHaveBeenCalled();
    expect(mocks.createCheckoutSession).not.toHaveBeenCalled();
  });

  it('lets an ordinary signed-in buyer without a workspace or membership start hosted checkout', async () => {
    const response = await createGuideCheckout(checkoutRequest('view'));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ url: 'https://checkout.stripe.com/session' });
    expect(mocks.createPurchase).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: 'buyer-a',
        guideSlug: 'bluetooth-connection-help',
        option: 'view',
        amountCents: 99,
        status: 'pending',
      }),
    });
    expect(mocks.createCheckoutSession).toHaveBeenCalledOnce();
  });

  it.each([
    ['view', 99, 0.99, 'View access'],
    ['print', 199, 1.99, 'Print access'],
  ] as const)(
    'creates a one-time %s checkout at the server-selected amount',
    async (option, amountCents, amountUsd, label) => {
      const response = await createGuideCheckout(checkoutRequest(option));

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ url: 'https://checkout.stripe.com/session' });
      expect(mocks.createPurchase).toHaveBeenCalledWith({
        data: {
          userId: 'buyer-a',
          guideSlug: guide.slug,
          option,
          amountCents,
          expectedCustomerEmail: 'buyer@example.test',
          status: 'pending',
        },
      });
      expect(mocks.createCheckoutSession).toHaveBeenCalledWith(
        expect.objectContaining({
          lineItems: [
            {
              name: guide.title + ' — ' + label,
              productKey: guideOptionProductKey(guide.slug, option),
              amountUsd,
              quantity: 1,
            },
          ],
          customerEmail: 'buyer@example.test',
          clientReferenceId: 'purchase-a',
        }),
      );
      const checkoutInput = mocks.createCheckoutSession.mock.calls[0]?.[0];
      expect(checkoutInput).not.toHaveProperty('amountUsd');
      expect(checkoutInput).not.toHaveProperty('recurring');
      expect(mocks.updatePurchase).toHaveBeenCalledWith({
        where: { id: 'purchase-a' },
        data: { stripeSessionId: 'cs_test_saved-session' },
      });
    },
  );

  it('fails closed when hosted checkout cannot confirm the product identity', async () => {
    mocks.createCheckoutSession.mockRejectedValue(new StripeBillingProductIdentityUnavailableError());

    const response = await createGuideCheckout(checkoutRequest('view'));

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: 'payment_identity_not_available' });
    expect(mocks.updatePurchase).not.toHaveBeenCalled();
  });
});

describe('guide purchase verification API', () => {
  it('keeps an unverified payment pending without granting access', async () => {
    mocks.verifyCheckoutSession.mockResolvedValue({ verified: false });

    const response = await verifyGuideCheckout(verifyRequest());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ state: 'pending' });
    expect(mocks.updateManyPurchases).not.toHaveBeenCalled();
  });

  it('marks the signed-in buyer paid only after the exact gross amount is confirmed', async () => {
    mocks.verifyCheckoutSession.mockResolvedValue({
      verified: true,
      payment: {
        amount_usd: 0.91,
        gross_amount_usd: 0.99,
        customer_email: 'buyer@example.test',
      },
      order: verifiedOrder('view'),
    });

    const response = await verifyGuideCheckout(verifyRequest());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ state: 'paid', slug: guide.slug });
    expect(mocks.verifyCheckoutSession).toHaveBeenCalledWith({ sessionId: 'cs_test_saved-session' });
    expect(mocks.updateManyPurchases).toHaveBeenCalledWith({
      where: { id: 'purchase-a', userId: 'buyer-a', status: 'pending' },
      data: { status: 'paid', paidAt: expect.any(Date) },
    });
  });

  it('grants print and view access only after the exact $1.99 print payment is verified', async () => {
    mocks.findPurchase.mockResolvedValue({
      ...pendingPurchase,
      option: 'print',
      amountCents: 199,
    });
    mocks.verifyCheckoutSession.mockResolvedValue({
      verified: true,
      payment: {
        amount_usd: 1.82,
        gross_amount_usd: 1.99,
        customer_email: 'buyer@example.test',
      },
      order: verifiedOrder('print'),
    });

    const response = await verifyGuideCheckout(verifyRequest());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      state: 'paid',
      slug: guide.slug,
      option: 'print',
    });
    expect(mocks.updateManyPurchases).toHaveBeenCalledWith({
      where: { id: 'purchase-a', userId: 'buyer-a', status: 'pending' },
      data: { status: 'paid', paidAt: expect.any(Date) },
    });
  });

  it('rejects a verified $0.99 payment for the $1.99 print option', async () => {
    mocks.findPurchase.mockResolvedValue({
      ...pendingPurchase,
      option: 'print',
      amountCents: 199,
    });
    mocks.verifyCheckoutSession.mockResolvedValue({
      verified: true,
      payment: {
        amount_usd: 0.91,
        gross_amount_usd: 0.99,
        customer_email: 'buyer@example.test',
      },
      order: verifiedOrder('print'),
    });

    const response = await verifyGuideCheckout(verifyRequest());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ state: 'amount_mismatch' });
    expect(mocks.updateManyPurchases).toHaveBeenCalledWith({
      where: { id: 'purchase-a', userId: 'buyer-a', status: 'pending' },
      data: { status: 'failed' },
    });
  });

  it.each([
    ['missing gross total', undefined],
    ['different gross total', 1.99],
  ])('fails closed for a verified checkout with a %s', async (_label, grossAmountUsd) => {
    mocks.verifyCheckoutSession.mockResolvedValue({
      verified: true,
      payment: {
        amount_usd: 0.91,
        gross_amount_usd: grossAmountUsd,
        customer_email: 'buyer@example.test',
      },
      order: verifiedOrder('view'),
    });

    const response = await verifyGuideCheckout(verifyRequest());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ state: 'amount_mismatch' });
    expect(mocks.updateManyPurchases).toHaveBeenCalledWith({
      where: { id: 'purchase-a', userId: 'buyer-a', status: 'pending' },
      data: { status: 'failed' },
    });
  });

  it.each([
    ['another account email', 'other@example.test'],
    ['no recorded email', undefined],
  ])('does not grant access when verified checkout has %s', async (_label, customerEmail) => {
    mocks.verifyCheckoutSession.mockResolvedValue({
      verified: true,
      payment: {
        amount_usd: 0.91,
        gross_amount_usd: 0.99,
        customer_email: customerEmail,
      },
      order: verifiedOrder('view'),
    });

    const response = await verifyGuideCheckout(verifyRequest());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ state: 'identity_mismatch' });
    expect(mocks.updateManyPurchases).toHaveBeenCalledWith({
      where: { id: 'purchase-a', userId: 'buyer-a', status: 'pending' },
      data: { status: 'failed' },
    });
  });

  it('cannot verify another account’s order', async () => {
    mocks.findPurchase.mockResolvedValue(null);

    const response = await verifyGuideCheckout(verifyRequest());

    expect(response.status).toBe(404);
    expect(mocks.findPurchase).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'purchase-a', userId: 'buyer-a' } }),
    );
    expect(mocks.verifyCheckoutSession).not.toHaveBeenCalled();
    expect(mocks.updateManyPurchases).not.toHaveBeenCalled();
  });

  it.each([
    ['no recorded Stripe order', null],
    ['another guide order', verifiedOrder('view', { referenceId: 'purchase-other' })],
    [
      'a different guide option',
      verifiedOrder('view', { productKey: 'byteharbor-guide:wifi-help:print' }),
    ],
  ])('does not grant access when Stripe returns %s', async (_label, order) => {
    mocks.verifyCheckoutSession.mockResolvedValue({
      verified: true,
      payment: {
        amount_usd: 0.91,
        gross_amount_usd: 0.99,
        customer_email: 'buyer@example.test',
      },
      order,
    });

    const response = await verifyGuideCheckout(verifyRequest());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ state: 'identity_mismatch' });
    expect(mocks.updateManyPurchases).toHaveBeenCalledWith({
      where: { id: 'purchase-a', userId: 'buyer-a', status: 'pending' },
      data: { status: 'failed' },
    });
  });
});
