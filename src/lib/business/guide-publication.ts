// @polsia:user-owned
export const GUIDE_SUMMARY_EXAMPLE = 'Example guide summary — replace before publishing.';
export const GUIDE_AUDIENCE_EXAMPLE = 'Example audience — replace before publishing.';

export function slugFromGuideTitle(title: string): string {
  const slug = title
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
    .replace(/-+$/g, '');

  return slug || 'guide';
}
