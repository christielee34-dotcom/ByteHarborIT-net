// @polsia:user-owned
export function guideRequestHref(title: string, publicUrl: string): string {
  const params = new URLSearchParams({ guideTitle: title, guideUrl: publicUrl });
  return `/request?${params.toString()}`;
}

export function formatGuideIssueDetails(title: string | null, publicUrl: string | null): string {
  const safeTitle = title?.trim().slice(0, 160) ?? '';
  const safeUrl = publicUrl?.trim().slice(0, 2048) ?? '';
  const lines = [
    safeTitle ? `Guide title: ${safeTitle}` : '',
    safeUrl ? `Guide URL: ${safeUrl}` : '',
  ].filter(Boolean);

  return lines.length > 0 ? `${lines.join('\n')}\n\n` : '';
}
