// @polsia:user-owned
import {
  type SupportRequest,
  SupportRequestCreate,
  SupportRequestCreated,
} from '@/lib/contracts/support-request';
import { supportRequestOwnerEmail, supportRequestReceiptEmail } from '@/lib/email/templates';

type RequestEmail = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

type CreateSupportRequestDependencies = {
  save: (data: ReturnType<typeof SupportRequestCreate.parse>) => Promise<SupportRequest>;
  ownerEmail?: string;
  additionalOwnerEmail?: string;
  /** Public origin used to build the admin link in the owner email. */
  adminBaseUrl?: string;
  sendEmail: (input: RequestEmail) => Promise<{ id: string }>;
  /** Records that the owner notification email was sent for this request. */
  markOwnerNotified?: (requestId: string) => Promise<void>;
};

function adminRequestUrl(baseUrl: string | undefined, requestId: string): string | undefined {
  const base = (baseUrl ?? process.env.NEXT_PUBLIC_APP_URL ?? 'https://byteharborit.net').replace(
    /\/+$/,
    '',
  );
  if (!base) return undefined;
  return `${base}/admin/requests/${encodeURIComponent(requestId)}`;
}

export type CreateSupportRequestResult =
  | { kind: 'invalid'; errors: Record<string, string> }
  | { kind: 'created'; request: ReturnType<typeof SupportRequestCreated.parse> };

function logEmailFailure(
  recipient: 'requester receipt' | 'owner notification' | 'additional owner notification',
  error: unknown,
) {
  const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  process.stderr.write(`POST /api/requests ${recipient} failed ${detail}\n`);
}

async function send(
  email: RequestEmail,
  sendEmail: CreateSupportRequestDependencies['sendEmail'],
  recipient: 'requester receipt' | 'owner notification' | 'additional owner notification',
): Promise<'sent' | 'failed'> {
  try {
    const result = await sendEmail(email);
    return result.id ? 'sent' : 'failed';
  } catch (error) {
    logEmailFailure(recipient, error);
    return 'failed';
  }
}

export async function createSupportRequest(
  input: unknown,
  dependencies: CreateSupportRequestDependencies,
): Promise<CreateSupportRequestResult> {
  const parsed = SupportRequestCreate.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
      const message = messages?.[0];
      if (message) errors[field] = message;
    }
    return { kind: 'invalid', errors };
  }

  const saved = await dependencies.save(parsed.data);

  const adminUrl = adminRequestUrl(dependencies.adminBaseUrl, saved.id);
  const ownerEmailContent = supportRequestOwnerEmail({ ...saved, adminUrl });

  // Send every notification at once: one slow destination (a proxy holding the
  // owner copy open) must not delay the response past the point where a saved
  // request looks failed to the person who submitted it. `send` never rejects,
  // so Promise.all always resolves and the saved request is returned.
  const [requesterReceipt, ownerNotification] = await Promise.all([
    send(
      { to: saved.requesterEmail, ...supportRequestReceiptEmail() },
      dependencies.sendEmail,
      'requester receipt',
    ),
    dependencies.ownerEmail
      ? send(
          { to: dependencies.ownerEmail, ...ownerEmailContent },
          dependencies.sendEmail,
          'owner notification',
        )
      : Promise.resolve('not_configured' as const),
    dependencies.additionalOwnerEmail
      ? send(
          { to: dependencies.additionalOwnerEmail, ...ownerEmailContent },
          dependencies.sendEmail,
          'additional owner notification',
        )
      : Promise.resolve(null),
  ]);

  if (ownerNotification === 'sent' && dependencies.markOwnerNotified) {
    try {
      await dependencies.markOwnerNotified(saved.id);
    } catch (error) {
      const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      process.stderr.write(`POST /api/requests owner notification timestamp failed ${detail}\n`);
    }
  }

  return {
    kind: 'created',
    request: SupportRequestCreated.parse({ ...saved, requesterReceipt, ownerNotification }),
  };
}
