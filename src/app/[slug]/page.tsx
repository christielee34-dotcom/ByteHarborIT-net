// @polsia:user-owned
import type { Metadata } from 'next';
import { PublishedGuidePage } from '@/components/custom/published-guide-page';
import { generateGuidePageMetadata } from '@/lib/business/guide-page-metadata';
import { siteName, siteUrl } from '@/lib/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return generateGuidePageMetadata(slug, siteUrl, siteName);
}

export default async function GuideBySlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PublishedGuidePage slug={slug} publicOrigin={siteUrl} />;
}
