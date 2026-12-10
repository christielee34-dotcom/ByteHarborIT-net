// @polsia:user-owned
import type { GuidePurchaseOptionInput } from '@/lib/contracts/guide-purchase';
import type { CheckoutOrder } from '@/lib/stripe-billing/schema';

export const GUIDE_OPTION_PRICE_CENTS: Record<GuidePurchaseOptionInput, number> = {
  view: 99,
  print: 199,
};

export type GuidePurchaseRecord = {
  userId: string;
  guideSlug: string;
  option: string;
  status: string;
};

export function guideOptionPriceCents(option: GuidePurchaseOptionInput): number {
  return GUIDE_OPTION_PRICE_CENTS[option];
}

export function guideOptionProductKey(guideSlug: string, option: GuidePurchaseOptionInput): string {
  return `byteharbor-guide:${guideSlug}:${option}`;
}

export function guideBuyerEmailMatches(
  expectedEmail: string | null | undefined,
  paidEmail: string | null | undefined,
): boolean {
  return Boolean(
    expectedEmail?.trim() &&
      paidEmail?.trim() &&
      expectedEmail.trim().toLowerCase() === paidEmail.trim().toLowerCase(),
  );
}

export function guideCheckoutLineItem(
  guideSlug: string,
  guideTitle: string,
  option: GuidePurchaseOptionInput,
) {
  return {
    name: `${guideTitle} — ${option === 'view' ? 'View access' : 'Print access'}`,
    productKey: guideOptionProductKey(guideSlug, option),
    amountUsd: guideOptionPriceCents(option) / 100,
    quantity: 1,
  };
}

export function guideCheckoutOrderMatches(
  order: CheckoutOrder | null | undefined,
  purchaseId: string,
  guideSlug: string,
  option: GuidePurchaseOptionInput,
): boolean {
  if (
    !order ||
    order.client_reference_id !== purchaseId ||
    order.mode !== 'payment' ||
    order.items.length !== 1
  ) {
    return false;
  }

  const item = order.items[0];
  return Boolean(
    item &&
      item.position === 0 &&
      item.product_key === guideOptionProductKey(guideSlug, option) &&
      item.quantity === 1 &&
      item.unit_amount_minor === guideOptionPriceCents(option) &&
      item.currency.toLowerCase() === 'usd' &&
      item.interval === null,
  );
}

export function hasGuideViewAccess(
  purchases: readonly GuidePurchaseRecord[],
  userId: string,
  guideSlug: string,
): boolean {
  return purchases.some(
    (purchase) =>
      purchase.userId === userId &&
      purchase.guideSlug === guideSlug &&
      purchase.status === 'paid' &&
      (purchase.option === 'view' || purchase.option === 'print'),
  );
}

export function hasGuidePrintAccess(
  purchases: readonly GuidePurchaseRecord[],
  userId: string,
  guideSlug: string,
): boolean {
  return purchases.some(
    (purchase) =>
      purchase.userId === userId &&
      purchase.guideSlug === guideSlug &&
      purchase.status === 'paid' &&
      purchase.option === 'print',
  );
}

export type GuidePaymentState = 'paid' | 'pending' | 'amount_mismatch';

export function resolveGuidePaymentState(
  verified: boolean,
  grossAmountUsd: number | null | undefined,
  expectedAmountCents: number,
): GuidePaymentState {
  if (!verified) return 'pending';
  if (
    grossAmountUsd === null ||
    grossAmountUsd === undefined ||
    !Number.isFinite(grossAmountUsd) ||
    grossAmountUsd !== expectedAmountCents / 100
  ) {
    return 'amount_mismatch';
  }
  return 'paid';
}
