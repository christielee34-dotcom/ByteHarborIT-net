import { describe, expect, it } from 'vitest';
import { builtInGuideContent } from '@/lib/business/built-in-guide-content';
import {
  guideCheckoutLineItem,
  guideBuyerEmailMatches,
  guideCheckoutOrderMatches,
  guideOptionProductKey,
  guideOptionPriceCents,
  hasGuidePrintAccess,
  hasGuideViewAccess,
  resolveGuidePaymentState,
  type GuidePurchaseRecord,
} from '@/lib/business/guide-purchase-rules';
import { buildGuidePdfSpec } from '@/lib/business/guide-pdf';
import type { CheckoutOrder } from '@/lib/stripe-billing/schema';

describe('guide purchase pricing and payment results', () => {
  it('maps each separate option to the exact server-side USD cents', () => {
    expect(guideOptionPriceCents('view')).toBe(99);
    expect(guideOptionPriceCents('print')).toBe(199);
    expect(guideOptionPriceCents('print')).not.toBe(guideOptionPriceCents('view') + 199);
    expect(guideCheckoutLineItem('printer-help', 'Printer troubleshooting', 'view')).toEqual({
      name: 'Printer troubleshooting — View access',
      productKey: 'byteharbor-guide:printer-help:view',
      amountUsd: 0.99,
      quantity: 1,
    });
    expect(guideCheckoutLineItem('printer-help', 'Printer troubleshooting', 'print')).toEqual({
      name: 'Printer troubleshooting — Print access',
      productKey: 'byteharbor-guide:printer-help:print',
      amountUsd: 1.99,
      quantity: 1,
    });
    expect(guideOptionProductKey('wifi-help', 'view')).toBe('byteharbor-guide:wifi-help:view');
  });

  it('matches verified checkout email to the account that started the purchase', () => {
    expect(guideBuyerEmailMatches('buyer@example.test', 'BUYER@example.test')).toBe(true);
    expect(guideBuyerEmailMatches('buyer@example.test', 'other@example.test')).toBe(false);
    expect(guideBuyerEmailMatches('buyer@example.test', undefined)).toBe(false);
    expect(guideBuyerEmailMatches(undefined, 'buyer@example.test')).toBe(false);
  });

  it('grants nothing until the stored checkout is verified at its exact amount', () => {
    expect(resolveGuidePaymentState(false, 0.99, 99)).toBe('pending');
    expect(resolveGuidePaymentState(true, null, 99)).toBe('amount_mismatch');
    expect(resolveGuidePaymentState(true, 1.99, 99)).toBe('amount_mismatch');
    expect(resolveGuidePaymentState(true, 0.99, 99)).toBe('paid');
    expect(resolveGuidePaymentState(true, 1.99, 199)).toBe('paid');
    expect(resolveGuidePaymentState(true, 0.991, 99)).toBe('amount_mismatch');
  });

  it('matches a verified order to its app order, product, quantity and USD price', () => {
    const order: CheckoutOrder = {
      checkout_id: 'checkout-record',
      mode: 'payment',
      client_reference_id: 'purchase-a',
      metadata: {},
      stripe_customer_id: null,
      stripe_subscription_id: null,
      items: [
        {
          position: 0,
          product_key: 'byteharbor-guide:wifi-help:view',
          name: 'Wi-Fi troubleshooting — View access',
          quantity: 1,
          unit_amount_minor: 99,
          currency: 'usd',
          interval: null,
        },
      ],
    };

    expect(guideCheckoutOrderMatches(order, 'purchase-a', 'wifi-help', 'view')).toBe(true);
    expect(guideCheckoutOrderMatches(order, 'purchase-b', 'wifi-help', 'view')).toBe(false);
    expect(guideCheckoutOrderMatches(order, 'purchase-a', 'printer-help', 'view')).toBe(false);
    expect(guideCheckoutOrderMatches(null, 'purchase-a', 'wifi-help', 'view')).toBe(false);
  });
});

describe('guide entitlements', () => {
  const storedPurchases: GuidePurchaseRecord[] = [
    { userId: 'buyer-a', guideSlug: 'wifi-help', option: 'view', status: 'paid' },
    { userId: 'buyer-a', guideSlug: 'printer-help', option: 'print', status: 'paid' },
    { userId: 'buyer-a', guideSlug: 'slow-computer-help', option: 'print', status: 'pending' },
  ];

  it('keeps a paid view entitlement available on later checks for the same account and guide', () => {
    expect(hasGuideViewAccess(storedPurchases, 'buyer-a', 'wifi-help')).toBe(true);
    expect(hasGuideViewAccess(storedPurchases, 'buyer-a', 'wifi-help')).toBe(true);
    expect(hasGuidePrintAccess(storedPurchases, 'buyer-a', 'wifi-help')).toBe(false);
  });

  it('does not unlock canceled, pending, or failed checkout records', () => {
    const unpaidPurchases: GuidePurchaseRecord[] = ['canceled', 'pending', 'failed'].map((status) => ({
      userId: 'buyer-a',
      guideSlug: 'external-monitor-not-detected',
      option: 'print',
      status,
    }));
    expect(
      hasGuideViewAccess(unpaidPurchases, 'buyer-a', 'external-monitor-not-detected'),
    ).toBe(false);
    expect(
      hasGuidePrintAccess(unpaidPurchases, 'buyer-a', 'external-monitor-not-detected'),
    ).toBe(false);
  });

  it('scopes print access to the buyer, guide and paid print option', () => {
    expect(hasGuideViewAccess(storedPurchases, 'buyer-a', 'printer-help')).toBe(true);
    expect(hasGuidePrintAccess(storedPurchases, 'buyer-a', 'printer-help')).toBe(true);
    expect(hasGuidePrintAccess(storedPurchases, 'buyer-a', 'wifi-help')).toBe(false);
    expect(hasGuideViewAccess(storedPurchases, 'buyer-b', 'printer-help')).toBe(false);
    expect(hasGuidePrintAccess(storedPurchases, 'buyer-b', 'printer-help')).toBe(false);
    expect(hasGuidePrintAccess(storedPurchases, 'buyer-a', 'slow-computer-help')).toBe(false);
  });
});

describe('guide PDF contents', () => {
  it('includes the complete guide body and each listed source', () => {
    const guide = builtInGuideContent['printer-help'];
    expect(guide).toBeDefined();
    if (!guide) throw new Error('Expected the built-in printer guide.');

    const spec = buildGuidePdfSpec(guide);
    const text = spec.blocks
      .flatMap((block) => {
        if (block.type === 'heading' || block.type === 'text') return [block.text];
        if (block.type === 'list') return block.items;
        return [];
      })
      .join('\n');

    expect(text).toContain('Restart the printer and your device once.');
    expect(text).toContain('support.microsoft.com/en-us/windows/hardware/printer');
    expect(text).toContain('support.apple.com/en-us/102895');
    expect(text).toContain('support.hp.com/us-en/document/ish_2026505-1746064-16');
  });
});
