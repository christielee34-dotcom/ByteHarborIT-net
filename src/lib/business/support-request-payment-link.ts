// @polsia:user-owned

export const SUPPORT_REQUEST_CONSULTING_FEE_USD = 20;

export type SupportRequestPaymentState = {
  id: string;
  requesterEmail: string;
  status: string;
  paymentLinkStatus: string | null;
  paymentLinkUrl: string | null;
};

export type SupportRequestCheckoutSession = {
  url: string;
  stripeSessionId: string;
  totalAmountUsd: number;
  recurring?: boolean;
};

type Dependencies = {
  find: (requestId: string) => Promise<SupportRequestPaymentState | null>;
  claim: (requestId: string) => Promise<boolean>;
  createCheckout: (request: SupportRequestPaymentState) => Promise<SupportRequestCheckoutSession>;
  save: (requestId: string, session: SupportRequestCheckoutSession) => Promise<void>;
  release: (requestId: string) => Promise<void>;
  markUnknown: (requestId: string) => Promise<void>;
  isDefiniteFailure: (error: unknown) => boolean;
};

export type SupportRequestPaymentLinkResult =
  | { kind: 'not_found' }
  | { kind: 'not_completed' }
  | { kind: 'pending' }
  | { kind: 'ready'; url: string }
  | { kind: 'failed'; error: unknown }
  | { kind: 'unknown'; error: unknown };

/** Create one fixed-price link only after completion, reusing the persisted URL on retries. */
export async function ensureSupportRequestPaymentLink(
  requestId: string,
  dependencies: Dependencies,
): Promise<SupportRequestPaymentLinkResult> {
  const request = await dependencies.find(requestId);
  if (!request) return { kind: 'not_found' };
  if (request.status !== 'completed') return { kind: 'not_completed' };
  if (request.paymentLinkUrl) return { kind: 'ready', url: request.paymentLinkUrl };

  const claimed = await dependencies.claim(requestId);
  if (!claimed) {
    const current = await dependencies.find(requestId);
    if (!current) return { kind: 'not_found' };
    if (current.paymentLinkUrl) return { kind: 'ready', url: current.paymentLinkUrl };
    if (current.paymentLinkStatus === 'unknown') return { kind: 'unknown', error: null };
    return { kind: 'pending' };
  }

  try {
    const session = await dependencies.createCheckout(request);
    if (
      session.totalAmountUsd !== SUPPORT_REQUEST_CONSULTING_FEE_USD ||
      session.recurring === true
    ) {
      throw new Error('Checkout response did not match the fixed one-time consulting fee.');
    }
    await dependencies.save(requestId, session);
    return { kind: 'ready', url: session.url };
  } catch (error) {
    if (dependencies.isDefiniteFailure(error)) {
      await dependencies.release(requestId);
      return { kind: 'failed', error };
    }
    await dependencies.markUnknown(requestId);
    return { kind: 'unknown', error };
  }
}
