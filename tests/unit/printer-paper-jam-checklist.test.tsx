import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PublishedGuidePage } from '@/components/custom/published-guide-page';
import { StepChecklist } from '@/components/custom/step-checklist';
import { apiFetch } from '@/lib/api-client';
import { createGuidePreview } from '@/lib/business/guide-preview';
import {
  printerPaperJamChecklist,
  printerPaperJamGuide,
} from '@/lib/business/printer-paper-jam-guide';

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/lib/auth-client', () => ({
  useSession: () => ({ data: null, isPending: false }),
}));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

const apiFetchMock = vi.mocked(apiFetch);
const publishedGuide = {
  ...printerPaperJamGuide,
  id: 'printer-paper-jam-guide',
  publishedAt: '2026-11-27T10:00:00.000Z',
  updatedAt: '2026-11-27T10:00:00.000Z',
  checklist: printerPaperJamChecklist,
};
const publicOrigin = 'https://byteharbor.example.test';

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  apiFetchMock.mockReset().mockImplementation(async (input) => {
    const path = String(input);
    if (path === '/api/guides') {
      return {
        items: [
          {
            id: publishedGuide.id,
            slug: publishedGuide.slug,
            title: publishedGuide.title,
            description: publishedGuide.description,
            audience: publishedGuide.audience,
            publishedAt: publishedGuide.publishedAt,
          },
        ],
      } as never;
    }
    if (path === '/api/guides/printer-paper-jam') {
      const preview = createGuidePreview(printerPaperJamGuide.body);
      return {
        ...publishedGuide,
        body: preview.body,
        sources: [],
        checklist: undefined,
        isPreview: true,
        lockedLineCount: preview.lockedLineCount,
      } as never;
    }
    throw new Error(`Unexpected API request: ${path}`);
  });
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('printer paper-jam checklist', () => {
  it('renders only the public preview and a two-option paywall while signed out', async () => {
    await act(async () => {
      root.render(<PublishedGuidePage slug="printer-paper-jam" publicOrigin={publicOrigin} />);
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.querySelector('h1')?.textContent).toBe(printerPaperJamGuide.title);
    expect(container.textContent).toContain('Paid guide preview');
    expect(container.textContent).toContain('instead of $0.99 USD');
    expect(container.textContent).toContain('Start with your exact model');
    expect(container.textContent).not.toContain('cut the jammed paper with scissors');
    expect(container.textContent).not.toContain('CAUTION HIGH TEMPERATURE');
    expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(0);
    expect(container.querySelectorAll('.bh-browser-guide-sources a')).toHaveLength(0);
    expect(container.querySelectorAll('.bh-guide-paywall .bh-guide-purchase-choice')).toHaveLength(2);
    expect(container.textContent).toContain('Open and read online · $0.99 USD');
    expect(container.textContent).toContain('PDF download or print + full online reader · $1.99 USD');
  });

  it('keeps this unscoped checklist visit-only and resets its state after remount', async () => {
    await act(async () => root.render(<StepChecklist checks={printerPaperJamChecklist} />));

    const first = container.querySelector<HTMLInputElement>('#tried-step-01');
    const second = container.querySelector<HTMLInputElement>('#tried-step-02');
    expect(first?.type).toBe('checkbox');
    expect(container.querySelector('label[for="tried-step-01"]')?.textContent).toContain(
      'I tried this step',
    );
    expect(first?.tabIndex).toBe(0);
    expect(first?.checked).toBe(false);
    expect(second?.checked).toBe(false);

    await act(async () => first?.click());
    expect(first?.checked).toBe(true);
    expect(second?.checked).toBe(false);

    await act(async () => second?.click());
    expect(first?.checked).toBe(true);
    expect(second?.checked).toBe(true);

    await act(async () => first?.click());
    expect(first?.checked).toBe(false);
    expect(second?.checked).toBe(true);

    await act(async () => root.render(null));
    await act(async () => root.render(<StepChecklist checks={printerPaperJamChecklist} />));
    expect(container.querySelector<HTMLInputElement>('#tried-step-01')?.checked).toBe(false);
    expect(container.querySelector<HTMLInputElement>('#tried-step-02')?.checked).toBe(false);
  });
});
