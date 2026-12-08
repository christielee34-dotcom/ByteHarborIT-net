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
  sendEmail: (input: RequestEmail) => Promise<{ id: string }>;
};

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
  const requesterReceipt = await send(
    { to: saved.requesterEmail, ...supportRequestReceiptEmail() },
    dependencies.sendEmail,
    'requester receipt',
  );
  const ownerNotification = dependencies.ownerEmail
    ? await send(
        {
          to: dependencies.ownerEmail,
          ...supportRequestOwnerEmail(saved),
        },
        dependencies.sendEmail,
        'owner notification',
      )
    : 'not_configured';

  if (dependencies.additionalOwnerEmail) {
    await send(
      {
        to: dependencies.additionalOwnerEmail,
        ...supportRequestOwnerEmail(saved),
      },
      dependencies.sendEmail,
      'additional owner notification',
    );
  }

  return {
    kind: 'created',
    request: SupportRequestCreated.parse({ ...saved, requesterReceipt, ownerNotification }),
  };
}
