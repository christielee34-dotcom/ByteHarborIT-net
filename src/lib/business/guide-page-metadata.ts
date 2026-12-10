// @polsia:user-owned
import type { Metadata } from 'next';
import { builtInGuideContent } from '@/lib/business/built-in-guide-content';
import { macbookKeyboardTrackpadGuide } from '@/lib/business/macbook-keyboard-trackpad-guide';
import { PublicGuideMetadata } from '@/lib/contracts/published-guide';

function fallbackMetadata(slug: string, siteUrl: string, siteName: string): Metadata {
  return {
    title: 'Troubleshooting Guide',
    description: `Practical IT troubleshooting guidance from ${siteName}.`,
    alternates: { canonical: new URL(`/${encodeURIComponent(slug)}`, siteUrl).href },
  };
}

export async function generateGuidePageMetadata(
  slug: string,
  siteUrl: string,
  siteName: string,
): Promise<Metadata> {
  const bundledGuide =
    slug === macbookKeyboardTrackpadGuide.slug
      ? macbookKeyboardTrackpadGuide
      : builtInGuideContent[slug];

  if (bundledGuide) {
    return {
      title: bundledGuide.title,
      description: bundledGuide.description,
      alternates: { canonical: new URL(`/${encodeURIComponent(slug)}`, siteUrl).href },
      openGraph: {
        title: bundledGuide.title,
        description: bundledGuide.description,
      },
    };
  }

  try {
    const endpoint = new URL(`/api/guides/${encodeURIComponent(slug)}/metadata`, siteUrl);
    const response = await fetch(endpoint, { cache: 'no-store' });
    if (!response.ok) return fallbackMetadata(slug, siteUrl, siteName);

    const parsed = PublicGuideMetadata.safeParse(await response.json());
    if (!parsed.success) return fallbackMetadata(slug, siteUrl, siteName);

    return {
      title: parsed.data.title,
      description: parsed.data.description,
      alternates: { canonical: new URL(`/${encodeURIComponent(slug)}`, siteUrl).href },
      openGraph: {
        title: parsed.data.title,
        description: parsed.data.description,
      },
    };
  } catch (error) {
    console.error(
      `GET /api/guides/${slug}/metadata for page metadata failed`,
      error instanceof Error ? `${error.name}: ${error.message}` : String(error),
    );
    return fallbackMetadata(slug, siteUrl, siteName);
  }
}
