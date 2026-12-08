import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuideDirectory } from '@/components/custom/guide-directory';
import { apiFetch } from '@/lib/api-client';
import { builtInGuides } from '@/lib/business/guide-directory';

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  session: { value: null as { user: { id: string; email: string } } | null },
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock('@/lib/auth-client', () => ({
  useSession: () => ({ data: mocks.session.value, isPending: false }),
}));
vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));

const apiFetchMock = vi.mocked(apiFetch);
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  mocks.push.mockReset();
  mocks.session.value = null;
  apiFetchMock.mockReset().mockResolvedValue({
    items: [
      {
        id: 'published-router-guide',
        slug: 'router-connection-checks',
        title: 'Router connection checks',
        description: 'Careful checks for a home router.',
        audience: 'Home users',
        publishedAt: '2026-11-25T10:00:00.000Z',
      },
    ],
  } as never);
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('DIY guide purchase options', () => {
  it('shows both separately priced choices on built-in and published guide cards', async () => {
    await act(async () => {
      root.render(<GuideDirectory guides={builtInGuides.slice(0, 1)} />);
      await Promise.resolve();
    });

    const cards = Array.from(container.querySelectorAll('.bh-guide-directory-card'));
    expect(cards).toHaveLength(2);
    for (const card of cards) {
      const options = card.querySelectorAll('.bh-guide-purchase-choice');
      expect(options).toHaveLength(2);
      expect(options[0]?.textContent).toContain('Open and read online · $0.99 USD');
      expect(options[0]?.textContent).toContain('Sign in to continue · $0.99 USD');
      expect(options[1]?.textContent).toContain('PDF download or print + full online reader · $1.99 USD');
      expect(options[1]?.textContent).toContain('Sign in for PDF + full reader · $1.99 USD');
      expect(card.textContent).toContain('alternative to $0.99 USD online access');
      expect(card.textContent).toContain('no extra $0.99 fee');
      expect(card.querySelectorAll('button')).toHaveLength(2);
    }
  });

  it('routes either choice to sign-in with the selected guide as the return destination', async () => {
    const { GuidePurchaseOptions } = await import('@/components/custom/guide-purchase-options');
    await act(async () => root.render(<GuidePurchaseOptions slug="wifi-help" detailHref="/wifi-help" />));

    const buttons = Array.from(container.querySelectorAll('button'));
    expect(buttons.map((button) => button.textContent?.trim())).toEqual([
      'Sign in to continue · $0.99 USD',
      'Sign in for PDF + full reader · $1.99 USD',
    ]);

    act(() => buttons[0]?.click());
    act(() => buttons[1]?.click());
    expect(mocks.push).toHaveBeenCalledWith('/login?returnTo=%2Fwifi-help');
    expect(mocks.push).toHaveBeenCalledTimes(2);
  });

  it('starts checkout from a visible option for an ordinary signed-in Bluetooth guide buyer', async () => {
    mocks.session.value = { user: { id: 'buyer-a', email: 'buyer@example.test' } };
    apiFetchMock.mockImplementation(async (input) => {
      if (String(input) === '/api/guide-purchases/bluetooth-connection-help') {
        return { viewAccess: false, printAccess: false } as never;
      }
      throw new Error('Stop the UI test before browser navigation.');
    });
    const { GuidePurchaseOptions } = await import('@/components/custom/guide-purchase-options');

    await act(async () => {
      root.render(
        <GuidePurchaseOptions
          slug="bluetooth-connection-help"
          detailHref="/bluetooth-connection-help"
          preview
        />,
      );
      await Promise.resolve();
    });
    const onlineButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Continue online',
    );
    expect(onlineButton).toBeDefined();

    await act(async () => {
      onlineButton?.click();
      await Promise.resolve();
    });

    expect(apiFetchMock).toHaveBeenCalledWith(
      '/api/guide-purchases/checkout',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ slug: 'bluetooth-connection-help', option: 'view' }),
      }),
    );
  });
});
