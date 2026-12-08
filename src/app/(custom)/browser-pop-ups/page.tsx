// @polsia:user-owned
import type { Metadata } from 'next';
import { PublishedGuidePage } from '@/components/custom/published-guide-page';
import { siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'How to Handle Unwanted Browser Pop-Ups Safely',
  description:
    'A safe, step-by-step guide to suspicious browser alerts, pop-up windows, site notifications, permissions, extensions, updates, and when to get help.',
  alternates: { canonical: '/browser-pop-ups' },
};

export default function BrowserPopUpsPage() {
  return (
    <PublishedGuidePage
      slug="browser-pop-ups"
      title="A safer way to handle unwanted browser pop-ups"
      description="A safe, step-by-step guide to suspicious browser alerts, pop-up windows, site notifications, permissions, extensions, updates, and when to get help."
      audience="For people and small businesses in the United States"
      publicOrigin={siteUrl}
    />
  );
}
