// @polsia:user-owned
'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api-client';
import { useSession } from '@/lib/auth-client';
import { GUIDE_OPTION_PRICE_CENTS } from '@/lib/business/guide-purchase-rules';
import {
  GuideEntitlement,
  GuidePurchaseCheckoutResponse,
  type GuidePurchaseOptionInput,
} from '@/lib/contracts/guide-purchase';

function apiErrorCode(error: unknown): string | null {
  if (!(error instanceof Error) || typeof error.cause !== 'object' || error.cause === null) {
    return null;
  }
  const cause = error.cause;
  return 'error' in cause && typeof cause.error === 'string' ? cause.error : null;
}

export function GuidePurchaseOptions({
  slug,
  detailHref,
  compact = false,
  preview = false,
  viewAccess: suppliedViewAccess,
  printAccess: suppliedPrintAccess,
}: {
  slug: string;
  detailHref: string;
  compact?: boolean;
  preview?: boolean;
  viewAccess?: boolean;
  printAccess?: boolean;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [viewAccess, setViewAccess] = useState(suppliedViewAccess ?? false);
  const [printAccess, setPrintAccess] = useState(suppliedPrintAccess ?? false);
  const [busyOption, setBusyOption] = useState<GuidePurchaseOptionInput | null>(null);

  useEffect(() => {
    if (suppliedViewAccess !== undefined || suppliedPrintAccess !== undefined) {
      setViewAccess(suppliedViewAccess ?? false);
      setPrintAccess(suppliedPrintAccess ?? false);
      return;
    }
    if (isPending) return;
    if (!session?.user) {
      setViewAccess(false);
      setPrintAccess(false);
      return;
    }

    let active = true;
    apiFetch(`/api/guide-purchases/${encodeURIComponent(slug)}`, { schema: GuideEntitlement })
      .then((access) => {
        if (!active) return;
        setViewAccess(access.viewAccess);
        setPrintAccess(access.printAccess);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isPending, session?.user, slug, suppliedPrintAccess, suppliedViewAccess]);

  async function chooseOption(option: GuidePurchaseOptionInput) {
    if (isPending) return;
    if (!session?.user) {
      router.push(`/login?returnTo=${encodeURIComponent(detailHref)}`);
      return;
    }

    if (option === 'view' && viewAccess) {
      router.push(detailHref);
      return;
    }
    if (option === 'print' && printAccess) {
      window.location.assign(`/api/guides/${encodeURIComponent(slug)}/pdf`);
      return;
    }

    setBusyOption(option);
    try {
      const result = await apiFetch('/api/guide-purchases/checkout', {
        method: 'POST',
        body: JSON.stringify({ slug, option }),
        schema: GuidePurchaseCheckoutResponse,
      });
      window.location.assign(result.url);
    } catch (error) {
      const code = apiErrorCode(error);
      if (code === 'Unauthorized') {
        router.push(`/login?returnTo=${encodeURIComponent(detailHref)}`);
        return;
      }
      toast.error(
        code === 'payments_not_enabled' ||
          code === 'stripe_billing_not_configured' ||
          code === 'payment_identity_not_available' ||
          code === 'stripe_not_onboarded' ||
          code === 'stripe_not_configured'
          ? 'Hosted checkout is unavailable right now. No guide access was granted; please try again later.'
          : 'Checkout could not be started. No guide access was granted; please try again.',
      );
    } finally {
      setBusyOption(null);
    }
  }

  const buttonSize = compact ? 'sm' : 'default';

  return (
    <fieldset
      className={compact ? 'bh-guide-purchase-options is-compact' : 'bh-guide-purchase-options'}
    >
      <legend className="sr-only">Choose one guide access option</legend>
      <div className="bh-guide-purchase-choice">
        <p>Open and read online · $0.99 USD</p>
        <Button
          type="button"
          size={buttonSize}
          disabled={isPending || busyOption !== null}
          onClick={() => chooseOption('view')}
        >
          {busyOption === 'view'
            ? 'Starting checkout…'
            : viewAccess
              ? 'Open purchased guide'
              : session?.user
                ? preview
                  ? 'Continue online'
                  : 'Pay $0.99 USD to continue reading'
                : preview
                  ? 'Sign in to continue online'
                  : 'Sign in to continue · $0.99 USD'}
        </Button>
      </div>
      <div className="bh-guide-purchase-choice">
        <p>
          PDF download or print + full online reader · $1.99 USD
          {preview ? ' (instead of $0.99 USD)' : ''}
        </p>
        <Button
          type="button"
          size={buttonSize}
          variant="outline"
          disabled={isPending || busyOption !== null}
          onClick={() => chooseOption('print')}
        >
          {busyOption === 'print'
            ? 'Starting checkout…'
            : printAccess
              ? 'Download printable PDF'
              : session?.user
                ? preview
                  ? 'Get PDF + reader'
                  : 'Pay $1.99 USD for PDF + full reader'
                : preview
                  ? 'Sign in for PDF + reader'
                  : 'Sign in for PDF + full reader · $1.99 USD'}
        </Button>
      </div>
      {!preview ? (
        <p className="bh-guide-alternative-note">
          Choose one. The $1.99 USD option is an alternative to $0.99 USD online access and includes
          both the PDF and online reader, with no extra $0.99 fee.
        </p>
      ) : null}
      <span className="sr-only">
        {`${GUIDE_OPTION_PRICE_CENTS.view} cents for online access. ${GUIDE_OPTION_PRICE_CENTS.print} cents for PDF and full reader access.`}
      </span>
    </fieldset>
  );
}
