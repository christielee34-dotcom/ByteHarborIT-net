// @polsia:user-owned
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuideFeedbackAdmin } from '@/components/custom/guide-feedback-admin';
import { GuideFeedbackPrompt } from '@/components/custom/guide-feedback-prompt';
import { PublishedGuidePage } from '@/components/custom/published-guide-page';
import { apiFetch } from '@/lib/api-client';

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));
vi.mock('@/lib/auth-client', () => ({ useSession: () => ({ data: null, isPending: false }) }));

const apiFetchMock = vi.mocked(apiFetch);
const publicOrigin = 'https://byteharbor.example.test';
const guideContent = {
  slug: 'wifi-help',
  title: 'Wi-Fi troubleshooting',
  description: 'Safe first checks for a connection issue.',
  audience: 'Readers',
  body: '## Safe checks\nTry one careful step at a time.',
  sources: [],
  isPreview: false,
  lockedLineCount: 0,
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  apiFetchMock.mockReset();
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('public guide feedback prompt', () => {
  it('appears on the public guide reader with keyboard-operable choices and no identity fields', async () => {
    apiFetchMock.mockResolvedValueOnce(guideContent);

    await act(async () => {
      root.render(<PublishedGuidePage slug="wifi-help" publicOrigin={publicOrigin} />);
      await Promise.resolve();
    });

    const section = container.querySelector('section[aria-labelledby="guide-feedback-title"]');
    const legend = section?.querySelector('legend');
    const buttons = Array.from(section?.querySelectorAll('button') ?? []);

    expect(legend?.textContent).toBe('Was this guide helpful?');
    expect(buttons.map((button) => button.textContent)).toEqual(['Yes', 'No']);
    expect(buttons.every((button) => button.tagName === 'BUTTON' && button.tabIndex === 0)).toBe(true);
    expect(section?.querySelectorAll('input, textarea, select')).toHaveLength(0);
    expect(section?.textContent).toContain('No sign-in or personal details needed.');
  });

  it('announces success only after the API accepts the vote', async () => {
    apiFetchMock.mockResolvedValueOnce({ accepted: true });
    await act(async () => root.render(<GuideFeedbackPrompt guideSlug="wifi-help" />));

    const yesButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Yes',
    );
    if (!yesButton) throw new Error('Yes vote button was not rendered');

    await act(async () => {
      yesButton.click();
      await Promise.resolve();
    });

    expect(container.querySelector('output')?.textContent).toBe(
      'Thanks. Your feedback has been recorded.',
    );
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(apiFetchMock).toHaveBeenCalledWith(
      '/api/guides/wifi-help/feedback',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ vote: 'yes' }) }),
    );
  });

  it('announces failures and leaves a choice available for retry', async () => {
    apiFetchMock.mockRejectedValueOnce(new Error('Request rejected'));
    apiFetchMock.mockResolvedValueOnce({ accepted: true });
    await act(async () => root.render(<GuideFeedbackPrompt guideSlug="wifi-help" />));

    const noButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'No',
    );
    if (!noButton) throw new Error('No vote button was not rendered');

    await act(async () => {
      noButton.click();
      await Promise.resolve();
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'Please try again.',
    );
    expect(container.querySelector('output')).toBeNull();
    expect(noButton.disabled).toBe(false);

    await act(async () => {
      noButton.click();
      await Promise.resolve();
    });
    expect(container.querySelector('output')?.textContent).toContain('recorded');
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(apiFetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('owner guide feedback totals UI', () => {
  it('shows totals returned for the public guide list, including zeroes', async () => {
    apiFetchMock.mockResolvedValueOnce({
      items: [
        { guideSlug: 'wifi-help', title: 'Wi-Fi troubleshooting', helpfulCount: 0, notHelpfulCount: 0 },
        {
          guideSlug: 'router-connection-checks',
          title: 'Router connection checks',
          helpfulCount: 6,
          notHelpfulCount: 3,
        },
      ],
    });

    await act(async () => {
      root.render(<GuideFeedbackAdmin />);
      await Promise.resolve();
    });

    expect(container.textContent).toContain('Wi-Fi troubleshooting');
    expect(container.textContent).toContain('Helpful0');
    expect(container.textContent).toContain('Not helpful0');
    expect(container.textContent).toContain('Router connection checks');
    expect(container.textContent).toContain('Helpful6');
    expect(container.textContent).toContain('Not helpful3');
    expect(apiFetchMock).toHaveBeenCalledWith(
      '/api/admin/guide-feedback',
      expect.objectContaining({ schema: expect.any(Object) }),
    );
  });
});
