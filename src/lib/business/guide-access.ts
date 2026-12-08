// @polsia:user-owned
import 'server-only';
import { browserPopUpsChecklist } from '@/lib/business/browser-pop-ups-guide';
import { builtInGuideContent } from '@/lib/business/built-in-guide-content';
import { computerPowerStartupChecklist } from '@/lib/business/computer-power-startup-guide';
import {
  printerPaperJamChecklist,
  printerPaperJamGuide,
} from '@/lib/business/printer-paper-jam-guide';
import {
  type GuidePurchaseContent,
  GuidePurchaseContentSchema,
} from '@/lib/contracts/guide-purchase';
import { prisma } from '@/lib/db';

export type GuideSummary = Pick<
  GuidePurchaseContent,
  'slug' | 'title' | 'description' | 'audience'
>;

export async function findGuideSummary(slug: string): Promise<GuideSummary | null> {
  const builtIn = builtInGuideContent[slug];
  if (builtIn) {
    return {
      slug: builtIn.slug,
      title: builtIn.title,
      description: builtIn.description,
      audience: builtIn.audience,
    };
  }

  const published = await prisma.publishedGuide.findFirst({
    where: { slug, isPublished: true },
    select: { slug: true, title: true, description: true, audience: true },
  });
  return published;
}

export async function listPublicGuideSummaries(): Promise<GuideSummary[]> {
  const summaries = new Map<string, GuideSummary>();

  for (const guide of Object.values(builtInGuideContent)) {
    summaries.set(guide.slug, {
      slug: guide.slug,
      title: guide.title,
      description: guide.description,
      audience: guide.audience,
    });
  }

  const published = await prisma.publishedGuide.findMany({
    where: { isPublished: true },
    select: { slug: true, title: true, description: true, audience: true },
  });
  for (const guide of published) {
    if (!summaries.has(guide.slug)) summaries.set(guide.slug, guide);
  }

  return [...summaries.values()].sort((left, right) => left.title.localeCompare(right.title));
}

export async function findGuideContent(slug: string): Promise<GuidePurchaseContent | null> {
  const builtIn = builtInGuideContent[slug];
  if (builtIn) return GuidePurchaseContentSchema.parse(builtIn);

  const published = await prisma.publishedGuide.findFirst({
    where: { slug, isPublished: true },
  });
  if (!published) return null;

  const isPrinterPaperJamGuide = published.slug === printerPaperJamGuide.slug;
  const source = isPrinterPaperJamGuide ? printerPaperJamGuide : published;

  return GuidePurchaseContentSchema.parse({
    slug: published.slug,
    title: published.title,
    description: published.description,
    audience: published.audience,
    body: source.body,
    sources: source.sources,
    ...(published.slug === 'browser-pop-ups' ? { checklist: browserPopUpsChecklist } : {}),
    ...(published.slug === 'computer-wont-turn-on-or-start'
      ? { checklist: computerPowerStartupChecklist }
      : {}),
    ...(isPrinterPaperJamGuide ? { checklist: printerPaperJamChecklist } : {}),
  });
}
