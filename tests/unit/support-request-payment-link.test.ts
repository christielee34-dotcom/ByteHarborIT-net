// @polsia:user-owned
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ensureSupportRequestPaymentLink,
  type SupportRequestCheckoutSession,
  type SupportRequestPaymentState,
} from '@/lib/business/support-request-payment-link';

const session: SupportRequestCheckoutSession = {
  url: 'https://checkout.example.test/cs_test_request',
  stripeSessionId: 'cs_test_request',
  totalAmountUsd: 20,
  recurring: false,
};

function makeDependencies(initial: Partial<SupportRequestPaymentState> = {}) {
  const request: SupportRequestPaymentState = {
    id: 'request-1',
    requesterEmail: 'customer@example.test',
    status: 'completed',
    paymentLinkStatus: null,
    paymentLinkUrl: null,
    ...initial,
  };
  const dependencies = {
    find: vi.fn(async () => ({ ...request })),
    claim: vi.fn(async () => true),
    createCheckout: vi.fn(async () => session),
    save: vi.fn(async (_requestId: string, saved: SupportRequestCheckoutSession) => {
      request.paymentLinkStatus = 'ready';
      request.paymentLinkUrl = saved.url;
    }),
    release: vi.fn(async () => {
      request.paymentLinkStatus = null;
    }),
    markUnknown: vi.fn(async () => {
      request.paymentLinkStatus = 'unknown';
    }),
    isDefiniteFailure: vi.fn(() => false),
  };
  return { request, dependencies };
}

describe('support request payment link completion gate', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('does not create a payment session until the consultation is completed', async () => {
    const { dependencies } = makeDependencies({ status: 'contacted' });

    await expect(ensureSupportRequestPaymentLink('request-1', dependencies)).resolves.toEqual({
      kind: 'not_completed',
    });
    expect(dependencies.claim).not.toHaveBeenCalled();
    expect(dependencies.createCheckout).not.toHaveBeenCalled();
  });

  it('reuses the persisted hosted link on later requests without creating another session', async () => {
    const { request, dependencies } = makeDependencies();
    const first = await ensureSupportRequestPaymentLink('request-1', dependencies);

    expect(first).toEqual({ kind: 'ready', url: session.url });
    expect(dependencies.createCheckout).toHaveBeenCalledTimes(1);

    const second = await ensureSupportRequestPaymentLink('request-1', dependencies);

    expect(second).toEqual({ kind: 'ready', url: session.url });
    expect(request.paymentLinkUrl).toBe(session.url);
    expect(dependencies.createCheckout).toHaveBeenCalledTimes(1);
    expect(dependencies.claim).toHaveBeenCalledTimes(1);
  });

  it('returns an existing link after losing a concurrent creation claim', async () => {
    const { request, dependencies } = makeDependencies();
    dependencies.claim.mockResolvedValue(false);
    dependencies.find
      .mockResolvedValueOnce({ ...request })
      .mockResolvedValueOnce({ ...request, paymentLinkStatus: 'ready', paymentLinkUrl: session.url });

    await expect(ensureSupportRequestPaymentLink('request-1', dependencies)).resolves.toEqual({
      kind: 'ready',
      url: session.url,
    });
    expect(dependencies.createCheckout).not.toHaveBeenCalled();
  });

  it('keeps a link creation claim pending instead of opening a second session', async () => {
    const { request, dependencies } = makeDependencies();
    dependencies.claim.mockResolvedValue(false);
    dependencies.find
      .mockResolvedValueOnce({ ...request })
      .mockResolvedValueOnce({ ...request, paymentLinkStatus: 'creating' });

    await expect(ensureSupportRequestPaymentLink('request-1', dependencies)).resolves.toEqual({
      kind: 'pending',
    });
    expect(dependencies.createCheckout).not.toHaveBeenCalled();
  });
});
