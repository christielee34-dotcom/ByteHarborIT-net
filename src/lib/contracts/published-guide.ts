// @polsia:user-owned
import { z } from 'zod';

export const GuideSource = z.object({
  label: z.string().min(1).max(140),
  url: z
    .string()
    .url()
    .refine((value) => value.startsWith('https://'), 'Use an HTTPS source.'),
});

export const GuideDraftPreview = z.object({
  id: z.string(),
  slug: z.string().max(100),
  title: z.string(),
  body: z.string(),
  sources: z.array(GuideSource).max(24),
});

export const PublishedGuideUpsert = z.object({
  slug: z
    .string()
    .min(1, 'Enter a URL slug.')
    .max(100, 'The URL slug must be 100 characters or fewer.')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and single hyphens.'),
  title: z.string().min(1, 'Enter a title.').max(160),
  description: z.string().min(1, 'Enter a description.').max(320),
  audience: z.string().min(1, 'Enter an audience.').max(160),
  body: z.string().min(1, 'Enter the guide content.').max(30000),
  sources: z.array(GuideSource).max(24),
});

export const PublishedGuideItem = PublishedGuideUpsert.extend({
  id: z.string(),
  publishedAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const PublishedGuideAdminItem = PublishedGuideItem.extend({ isPublished: z.boolean() });
export const PublishedGuideStatus = z.object({ id: z.string(), isPublished: z.boolean() });
export const PublishedGuideList = z.object({ items: z.array(PublishedGuideAdminItem) });

export const PublishGuideDraft = z.object({
  draftId: z.string().min(1, 'Select a saved draft.'),
  slug: z
    .string()
    .min(1, 'Enter a URL slug.')
    .max(100, 'The URL slug must be 100 characters or fewer.')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and single hyphens.')
    .refine(
      (value) =>
        ![
          'admin',
          'api',
          'dashboard',
          'example',
          'faq',
          'guides',
          'health',
          'iphone-wi-fi-wont-connect',
          'ipad-apps-freezing',
          'macbook-wont-turn-on',
          'it-consulting',
          'laptop-wont-charge',
          'login',
          'printer-help',
          'pixel-bluetooth-wont-pair',
          'profile',
          'request',
          'signup',
          'slow-computer-help',
          'samsung-galaxy-wi-fi-wont-connect',
          'wifi-help',
        ].includes(value),
      'This URL is already used by a ByteHarbor page.',
    ),
  description: z.string().trim().min(1, 'Enter a guide summary.').max(320),
  audience: z.string().trim().min(1, 'Enter an audience.').max(160),
  sources: z.array(GuideSource).max(24).optional(),
  publishedSlug: z.string().max(100).optional(),
  publishedUpdatedAt: z.string().datetime().optional(),
});

export const PublishedGuideSummary = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  audience: z.string(),
  publishedAt: z.string().datetime(),
});

export const PublicGuideMetadata = z.object({
  title: z.string(),
  description: z.string(),
});

export const PublishedGuideDirectory = z.object({ items: z.array(PublishedGuideSummary) });

export type PublishedGuideInput = z.infer<typeof PublishedGuideUpsert>;
export type PublishedGuide = z.infer<typeof PublishedGuideItem>;
export type PublishedGuideAdmin = z.infer<typeof PublishedGuideAdminItem>;
export type PublishedGuideStatusValue = z.infer<typeof PublishedGuideStatus>;
export type PublishGuideDraftInput = z.infer<typeof PublishGuideDraft>;
export type PublishedGuideSummaryItem = z.infer<typeof PublishedGuideSummary>;
export type GuideDraftPreviewItem = z.infer<typeof GuideDraftPreview>;
