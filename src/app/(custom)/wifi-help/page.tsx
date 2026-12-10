// @polsia:user-owned
import type { Metadata } from 'next';
import { PublishedGuidePage } from '@/components/custom/published-guide-page';
import { siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Wi-Fi Troubleshooting Guide',
  description:
    'Safe first checks for common home and small-business Wi-Fi connection problems across the United States, with clear cues for when to get expert help.',
  alternates: { canonical: '/wifi-help' },
};

export default function WifiHelpPage() {
  return (
    <PublishedGuidePage
      slug="wifi-help"
      title="Wi-Fi troubleshooting"
      description="Safe first checks for common home and small-business Wi-Fi connection problems across the United States, with clear cues for when to get expert help."
      audience="U.S. homes and small businesses"
      publicOrigin={siteUrl}
    />
  );
}
