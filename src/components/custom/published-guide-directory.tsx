// @polsia:user-owned
'use client';

import { GuideDirectory } from '@/components/custom/guide-directory';

export function PublishedGuideDirectory({ existingSlugs }: { existingSlugs: string[] }) {
  return <GuideDirectory guides={[]} existingSlugs={existingSlugs} showSearch={false} />;
}
