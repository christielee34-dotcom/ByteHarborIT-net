// @polsia:user-owned
export const GUIDE_PREVIEW_VISIBLE_PERCENT = 25;

export type GuidePreview = {
  body: string;
  lockedLineCount: number;
};

function cleanMarkdownTail(value: string): string {
  let result = value;
  const openLink = result.lastIndexOf('](');
  const closeLink = result.lastIndexOf(')');
  if (openLink > closeLink) result = result.slice(0, openLink);

  const lastLineStart = result.lastIndexOf('\n') + 1;
  const lastLine = result.slice(lastLineStart).trimStart();
  if (/^#{1,3}\s/.test(lastLine) && !result.endsWith('\n')) {
    result = result.slice(0, lastLineStart);
  }

  return result.trimEnd();
}

export function createGuidePreview(body: string): GuidePreview {
  const maxLength = Math.max(1, Math.floor((body.length * GUIDE_PREVIEW_VISIBLE_PERCENT) / 100));
  let preview = body.slice(0, maxLength);
  const paragraphBoundary = preview.lastIndexOf('\n\n');
  if (paragraphBoundary >= Math.floor(maxLength * 0.55)) {
    preview = preview.slice(0, paragraphBoundary);
  } else {
    const lineBoundary = preview.lastIndexOf('\n');
    if (lineBoundary >= Math.floor(maxLength * 0.55)) preview = preview.slice(0, lineBoundary);
  }

  preview = cleanMarkdownTail(preview);
  if (preview.length === 0 && body.length > 0) {
    preview = cleanMarkdownTail(body.slice(0, maxLength));
  }

  const hiddenCharacters = Math.max(0, body.length - preview.length);
  return {
    body: preview,
    lockedLineCount: Math.max(12, Math.ceil(hiddenCharacters / 70)),
  };
}
