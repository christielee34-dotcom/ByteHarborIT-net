// @polsia:user-owned
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { SupportRequestCreatedData } from '@/lib/contracts/support-request';

export type RequestConfirmationStatus = Pick<
  SupportRequestCreatedData,
  'requesterReceipt' | 'ownerNotification'
>;

export function RequestConfirmation({ status }: { status: RequestConfirmationStatus }) {
  return (
    <section
      className="bh-request-card bh-request-success"
      aria-live="polite"
      aria-labelledby="success-title"
    >
      <span className="bh-success-mark" aria-hidden="true">
        ✓
      </span>
      <p className="bh-request-eyebrow">Request saved</p>
      <h2 id="success-title">Your request has been saved.</h2>
      <p>
        It’s in ByteHarbor’s queue. The team can review it and follow up using the contact details
        you provided.
      </p>
      {status.requesterReceipt === 'sent' ? (
        <p className="bh-request-safety">A receipt email was sent.</p>
      ) : (
        <p className="bh-request-safety">
          Your request is saved, but we could not send a receipt email.
        </p>
      )}
      {status.ownerNotification === 'not_configured' ? (
        <p className="bh-request-safety">
          Owner notification is not configured, so the team has not been notified.
        </p>
      ) : null}
      {status.ownerNotification === 'failed' ? (
        <p className="bh-request-safety">
          Your request is saved, but the team could not be notified automatically.
        </p>
      ) : null}
      <Button asChild variant="outline">
        <Link href="/">Back to ByteHarbor</Link>
      </Button>
    </section>
  );
}
