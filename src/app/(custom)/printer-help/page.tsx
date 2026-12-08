// @polsia:user-owned
import type { Metadata } from 'next';
import { PublishedGuidePage } from '@/components/custom/published-guide-page';
import { siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Printer Connection Help',
  description:
    'Safe, ordered checks for common home and small-business printer connection problems in the United States, with clear points to stop and get help.',
  alternates: { canonical: '/printer-help' },
};

export default function PrinterHelpPage() {
  return (
    <PublishedGuidePage
      slug="printer-help"
      title="Printer troubleshooting"
      description="Safe, ordered checks for common home and small-business printer connection problems in the United States, with clear points to stop and get help."
      audience="U.S. homes and small businesses"
      publicOrigin={siteUrl}
    />
  );
}
