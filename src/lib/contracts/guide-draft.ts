// @polsia:user-owned
import { z } from 'zod';

export const GuideDraftCreate = z.object({
  title: z
    .string()
    .max(160, 'Title must be 160 characters or fewer.')
    .refine((value) => value.trim().length > 0, 'Enter a title.'),
  body: z
    .string()
    .max(20000, 'Body must be 20,000 characters or fewer.')
    .refine((value) => value.trim().length > 0, 'Enter the guide body.'),
});

export const GuideDraftItem = GuideDraftCreate.extend({
  id: z.string(),
  status: z.literal('draft'),
  createdAt: z.string().datetime(),
});

export const GuideDraftUpdate = GuideDraftCreate.extend({
  id: z.string().min(1, 'Select a saved draft.'),
});

export const GuideDraftList = z.object({ items: z.array(GuideDraftItem) });

export type GuideDraftFormValues = z.infer<typeof GuideDraftCreate>;
export type GuideDraft = z.infer<typeof GuideDraftItem>;
