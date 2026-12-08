// @polsia:user-owned
import type { Metadata } from 'next';
import { GuideFeedbackAdmin } from '@/components/custom/guide-feedback-admin';
import { GuideLibrary } from '@/components/custom/guide-library';
import { PublishedGuideEditor } from '@/components/custom/published-guide-editor';
import { siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Guide drafts',
  description: 'Create and review private ByteHarbor guide drafts.',
};

export default function AdminGuidesPage() {
  return (
    <div className="mx-auto w-full max-w-4xl">
      <PublishedGuideEditor publicOrigin={siteUrl} />
      <GuideFeedbackAdmin />
      <GuideLibrary />
    </div>
  );
}
