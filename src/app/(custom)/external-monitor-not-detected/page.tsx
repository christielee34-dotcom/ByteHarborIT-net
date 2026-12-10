// @polsia:user-owned
import type { Metadata } from 'next';
import { PublishedGuidePage } from '@/components/custom/published-guide-page';
import { siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'External Monitor Not Detected Guide',
  description:
    'Safe Windows and macOS checks when a computer does not detect an external monitor, with clear cues for when to stop and get help.',
  alternates: { canonical: '/external-monitor-not-detected' },
};

export default function ExternalMonitorNotDetectedPage() {
  return (
    <PublishedGuidePage
      slug="external-monitor-not-detected"
      title="External monitor not detected"
      description="Safe Windows and macOS checks when a computer does not detect an external monitor, with clear cues for when to stop and get help."
      audience="U.S. individuals and small businesses"
      publicOrigin={siteUrl}
    />
  );
}
