// @polsia:user-owned
'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api-client';
import type { GuidePurchaseVerificationResult } from '@/lib/contracts/guide-purchase';
import { GuidePurchaseVerification } from '@/lib/contracts/guide-purchase';

type Verification = GuidePurchaseVerificationResult;
type ResultState =
  | 'loading'
  | 'paid'
  | 'pending'
  | 'amount_mismatch'
  | 'identity_mismatch'
  | 'failed'
  | 'error';

export function GuideCheckoutReturn({ orderId }: { orderId: string | null }) {
  const [result, setResult] = useState<Verification | null>(null);
  const [state, setState] = useState<ResultState>(orderId ? 'loading' : 'error');
  const [retryGeneration, setRetryGeneration] = useState(0);
  const generationRef = useRef(0);

  useEffect(() => {
    const currentOrderId = orderId;
    if (!currentOrderId) return;
    const encodedOrderId = encodeURIComponent(currentOrderId);
    const currentGeneration = retryGeneration;
    generationRef.current = currentGeneration;
    let active = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    async function checkPayment() {
      try {
        const verification = await apiFetch(
          `/api/guide-purchases/verify?order_id=${encodedOrderId}`,
          { schema: GuidePurchaseVerification },
        );
        if (!active || generationRef.current !== currentGeneration) return;
        setResult(verification);
        setState(verification.state);
        if (verification.state === 'pending' && attempts < 9) {
          attempts += 1;
          timeout = setTimeout(() => void checkPayment(), 1500);
        }
      } catch {
        if (!active || generationRef.current !== currentGeneration) return;
        if (attempts < 9) {
          attempts += 1;
          setState('loading');
          timeout = setTimeout(() => void checkPayment(), 1500);
        } else {
          setState('error');
        }
      }
    }

    setState('loading');
    void checkPayment();
    return () => {
      active = false;
      if (timeout) clearTimeout(timeout);
    };
  }, [orderId, retryGeneration]);

  const guideHref = result ? `/${result.slug}` : '/guides';
  const returnTo = `/checkout/guide?order_id=${encodeURIComponent(orderId ?? '')}`;

  return (
    <section className="bh-guide-paywall bh-guide-checkout-result" aria-live="polite">
      <p className="bh-wifi-kicker">ByteHarbor guide checkout</p>
      <h1>
        {state === 'paid'
          ? 'Payment confirmed'
          : state === 'loading'
            ? 'Checking payment'
            : 'Payment not confirmed'}
      </h1>
      {state === 'loading' ? (
        <p>We are verifying the checkout before unlocking your guide.</p>
      ) : null}
      {state === 'paid' ? (
        <>
          <p>Your purchase is saved to your account. Your guide access is ready.</p>
          <Button asChild>
            <Link href={guideHref}>Open your guide</Link>
          </Button>
          {result?.option === 'print' ? (
            <a
              className="bh-guide-owned-link"
              href={`/api/guides/${encodeURIComponent(result.slug)}/pdf`}
            >
              Download your printable PDF
            </a>
          ) : null}
        </>
      ) : null}
      {state === 'pending' ? (
        <output>
          The payment is not confirmed yet, so no access has been granted. We will check again
          briefly; you can also return to the guide and retry checkout.
        </output>
      ) : null}
      {state === 'amount_mismatch' ? (
        <p role="alert">
          We could not confirm the selected guide price. No access has been granted. Return to the
          guide to try again.
        </p>
      ) : null}
      {state === 'identity_mismatch' ? (
        <p role="alert">
          This payment could not be matched to the account, guide, and access option used to start
          checkout. No access was granted. Return to the guide and try again.
        </p>
      ) : null}
      {state === 'failed' ? (
        <p role="alert">
          This checkout could not be verified. No access has been granted. Return to the guide and
          choose an option to try again.
        </p>
      ) : null}
      {state === 'error' ? (
        <p role="alert">
          We could not check this payment. Sign in to the account used for checkout, then retry the
          check.
        </p>
      ) : null}
      {state === 'pending' || state === 'error' ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => setRetryGeneration((generation) => generation + 1)}
        >
          Check payment again
        </Button>
      ) : null}
      {state !== 'paid' ? (
        <Link
          className="bh-guide-owned-link"
          href={state === 'error' ? `/login?returnTo=${encodeURIComponent(returnTo)}` : guideHref}
        >
          {state === 'error' ? 'Sign in' : 'Return to guide options'}
        </Link>
      ) : null}
    </section>
  );
}
