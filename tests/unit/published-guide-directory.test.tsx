import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PublishedGuideDirectory } from '@/components/custom/published-guide-directory';
import { apiFetch } from '@/lib/api-client';
import { iphoneStartupConnectivityGuide } from '@/lib/business/iphone-startup-connectivity-guide';

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const apiFetchMock = vi.mocked(apiFetch);
const publishedGuide = {
  id: 'published-router-firmware-guide',
  slug: 'router-firmware-help',
  title: 'Router Firmware Update Troubleshooting',
  description:
    'Safe, model-aware checks for router firmware updates, plus clear signs to stop and ask for help.',
  audience: 'U.S. individuals and small businesses',
  publishedAt: '2026-11-25T10:00:00.000Z',
};
const publishedIphoneGuide = {
  id: 'published-iphone-startup-connectivity-guide',
  slug: iphoneStartupConnectivityGuide.slug,
  title: iphoneStartupConnectivityGuide.title,
  description: iphoneStartupConnectivityGuide.description,
  audience: iphoneStartupConnectivityGuide.audience,
  publishedAt: '2026-12-04T10:00:00.000Z',
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  apiFetchMock.mockReset().mockResolvedValue(
    {
      items: [
        publishedGuide,
        publishedIphoneGuide,
        { ...publishedGuide, id: 'duplicate-record' },
        { ...publishedGuide, id: 'static-record', slug: 'wifi-help', title: 'Static guide' },
      ],
    } as never,
  );
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('published guide directory', () => {
  it('shows published summaries, omits existing page slugs, and lists each slug once', async () => {
    await act(async () => root.render(<PublishedGuideDirectory existingSlugs={['wifi-help']} />));
    await act(async () => Promise.resolve());

    expect(container.textContent).toContain('Router Firmware Update Troubleshooting');
    expect(container.textContent).toContain(
      'Safe, model-aware checks for router firmware updates, plus clear signs to stop and ask for help.',
    );
    expect(container.textContent).toContain('U.S. individuals and small businesses');
    expect(container.textContent).not.toContain('Static guide');
    expect(container.querySelectorAll('a[href="/router-firmware-help"]')).toHaveLength(1);
    expect(container.textContent).toContain(iphoneStartupConnectivityGuide.title);
    expect(
      container.querySelectorAll(`a[href="/${iphoneStartupConnectivityGuide.slug}"]`),
    ).toHaveLength(1);
  });
});
