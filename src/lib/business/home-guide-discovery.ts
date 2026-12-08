// @polsia:user-owned
import type { PublishedGuideSummaryItem } from '@/lib/contracts/published-guide';

export const HOME_GUIDE_LIMIT = 3;

export function selectRecentGuides(
  guides: readonly PublishedGuideSummaryItem[],
): PublishedGuideSummaryItem[] {
  return [...guides]
    .sort((first, second) => Date.parse(second.publishedAt) - Date.parse(first.publishedAt))
    .slice(0, HOME_GUIDE_LIMIT);
}
