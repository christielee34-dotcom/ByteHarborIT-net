// @polsia:user-owned
import type { Metadata } from 'next';
import { PublishedGuidePage } from '@/components/custom/published-guide-page';
import { siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Slow Computer Troubleshooting Guide',
  description:
    'Safe, reversible slow-computer checks for individuals and small businesses in the United States, with clear cues for when to stop and get help.',
  alternates: { canonical: '/slow-computer-help' },
};

export default function SlowComputerHelpPage() {
  return (
    <PublishedGuidePage
      slug="slow-computer-help"
      title="Slow-computer troubleshooting"
      description="Safe, reversible slow-computer checks for individuals and small businesses in the United States, with clear cues for when to stop and get help."
      audience="U.S. individuals and small businesses"
      publicOrigin={siteUrl}
    />
  );
}
