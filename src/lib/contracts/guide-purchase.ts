// @polsia:user-owned
import { z } from 'zod';

export const GuidePurchaseOption = z.enum(['view', 'print']);
export type GuidePurchaseOptionValue = z.infer<typeof GuidePurchaseOption>;

export const GuidePurchaseCheckoutRequest = z.object({
  slug: z.string().min(1).max(100),
  option: GuidePurchaseOption,
});

export const GuidePurchaseCheckoutResponse = z.object({
  url: z.string().url(),
});

export const GuideEntitlement = z.object({
  viewAccess: z.boolean(),
  printAccess: z.boolean(),
});

export const GuidePurchaseContentSchema = z.object({
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  audience: z.string(),
  body: z.string(),
  sources: z.array(z.object({ label: z.string(), url: z.string().url() })),
  checklist: z
    .array(z.object({ number: z.string(), title: z.string(), text: z.string() }))
    .optional(),
});

export const GuideContentResponse = GuidePurchaseContentSchema.extend({
  isPreview: z.boolean(),
  lockedLineCount: z.number().int().nonnegative(),
});

export const GuidePurchaseVerification = z.object({
  state: z.enum(['paid', 'pending', 'amount_mismatch', 'identity_mismatch', 'failed']),
  slug: z.string(),
  option: GuidePurchaseOption,
});

export type GuidePurchaseOptionInput = z.infer<typeof GuidePurchaseOption>;
export type GuidePurchaseContent = z.infer<typeof GuidePurchaseContentSchema>;
export type GuidePurchaseVerificationResult = z.infer<typeof GuidePurchaseVerification>;
