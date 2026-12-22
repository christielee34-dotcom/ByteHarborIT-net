// @polsia:user-owned
import { z } from 'zod';

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined));

export const SupportRequestCreate = z
  .object({
    requesterName: z.string().trim().min(2).max(100),
    requesterEmail: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    requesterPhone: optionalText(30),
    requesterType: z.enum(['individual', 'small_business']),
    businessName: optionalText(120),
    issueType: z.enum(['network', 'device', 'security', 'account_access', 'files_data', 'other']),
    riskLevel: z.enum(['routine', 'security_concern', 'data_at_risk']),
    deviceOrService: z.string().trim().min(2).max(120),
    device: z.string().trim().min(2).max(120),
    operatingSystem: z.string().trim().min(2).max(120),
    issueSummary: z.string().trim().min(5).max(140),
    issueDetails: z.string().trim().min(20).max(4000),
    stepsTried: optionalText(2000),
  })
  .strict()
  .superRefine((values, context) => {
    if (values.requesterType === 'small_business' && !values.businessName) {
      context.addIssue({
        code: 'custom',
        path: ['businessName'],
        message: 'Enter your business name.',
      });
    }
  });

export const SupportRequestItem = z.object({
  id: z.string(),
  requesterName: z.string(),
  requesterEmail: z.string().email(),
  requesterPhone: z.string().nullable(),
  requesterType: z.enum(['individual', 'small_business']),
  businessName: z.string().nullable(),
  issueType: z.enum(['network', 'device', 'security', 'account_access', 'files_data', 'other']),
  riskLevel: z.enum(['routine', 'security_concern', 'data_at_risk']),
  deviceOrService: z.string(),
  device: z.string().nullable().optional(),
  operatingSystem: z.string().nullable().optional(),
  issueSummary: z.string(),
  issueDetails: z.string(),
  stepsTried: z.string().nullable(),
  status: z.enum(['new', 'contacted', 'completed']),
  createdAt: z.string().datetime(),
});

function isCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return false;

  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

export const FollowUpDueDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isCalendarDate, 'Enter a valid calendar date.');

export const SupportRequestAdminQueueItem = SupportRequestItem.extend({
  followUpDueDate: FollowUpDueDate.nullable(),
  ownerNotifiedAt: z.string().datetime().nullable(),
});

export const SupportRequestAdminQueue = z.object({
  requests: z.array(SupportRequestAdminQueueItem),
});

export const SupportRequestDetail = SupportRequestItem.extend({
  internalNote: z.string().nullable(),
  followUpDueDate: FollowUpDueDate.nullable(),
  completedAt: z.string().datetime().nullable(),
  ownerNotifiedAt: z.string().datetime().nullable(),
  paymentLinkUrl: z.string().url().nullable(),
  paymentLinkStatus: z.enum(['creating', 'ready', 'unknown']).nullable(),
});

export const SupportRequestInternalNoteUpdate = z.object({
  note: z.string().max(4000),
});

export const SupportRequestInternalNote = z.object({
  requestId: z.string(),
  note: z.string().nullable(),
});

export const SupportRequestFollowUpUpdate = z
  .object({ followUpDueDate: FollowUpDueDate.nullable() })
  .strict();

export const SupportRequestFollowUpDate = z.object({
  requestId: z.string(),
  followUpDueDate: FollowUpDueDate.nullable(),
});

export const SupportRequestCreated = SupportRequestItem.extend({
  device: z.string(),
  operatingSystem: z.string(),
  requesterReceipt: z.enum(['sent', 'failed']),
  ownerNotification: z.enum(['sent', 'failed', 'not_configured']),
});

export const SupportRequestList = z.object({ requests: z.array(SupportRequestItem) });
export const SupportRequestStatusUpdate = z
  .object({ status: z.enum(['new', 'contacted']) })
  .strict();

export type SupportRequestFormValues = z.input<typeof SupportRequestCreate>;
export type SupportRequest = z.infer<typeof SupportRequestItem>;
export type SupportRequestAdminQueueItemData = z.infer<typeof SupportRequestAdminQueueItem>;
export type SupportRequestDetailData = z.infer<typeof SupportRequestDetail>;
export type SupportRequestInternalNoteData = z.infer<typeof SupportRequestInternalNote>;
export type SupportRequestFollowUpDateData = z.infer<typeof SupportRequestFollowUpDate>;
export type SupportRequestCreatedData = z.infer<typeof SupportRequestCreated>;
