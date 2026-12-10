import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuideCheckoutReturn } from '@/components/custom/guide-checkout-return';
import { apiFetch } from '@/lib/api-client';

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));

const apiFetchMock = vi.mocked(apiFetch);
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

describe('guide checkout return', () => {
  it('shows pending without access and lets the buyer check again', async () => {
    apiFetchMock
      .mockResolvedValueOnce({ state: 'pending', slug: 'wifi-help', option: 'view' } as never)
      .mockResolvedValueOnce({ state: 'paid', slug: 'wifi-help', option: 'view' } as never);

    await act(async () => root.render(<GuideCheckoutReturn orderId="purchase-a" />));
    expect(container.textContent).toContain('Payment not confirmed');
    expect(container.textContent).toContain('no access has been granted');
    expect(container.querySelector('a[href="/wifi-help"]')?.textContent).toBe(
      'Return to guide options',
    );

    const retryButton = container.querySelector<HTMLButtonElement>('button');
    expect(retryButton?.textContent).toContain('Check payment again');
    await act(async () => {
      retryButton?.click();
      await Promise.resolve();
    });
    expect(container.textContent).toContain('Payment confirmed');
    expect(container.querySelector('a[href="/wifi-help"]')?.textContent).toBe('Open your guide');
  });

  it.each([
    ['amount_mismatch', 'We could not confirm the selected guide price.'],
    ['failed', 'This checkout could not be verified.'],
  ] as const)('shows %s as unconfirmed with a return path', async (state, message) => {
    apiFetchMock.mockResolvedValueOnce({ state, slug: 'wifi-help', option: 'print' } as never);

    await act(async () => root.render(<GuideCheckoutReturn orderId="purchase-a" />));

    expect(container.textContent).toContain(message);
    expect(container.querySelector('a[href="/wifi-help"]')?.textContent).toBe(
      'Return to guide options',
    );
    expect(container.textContent).not.toContain('Download your printable PDF');
  });
});
