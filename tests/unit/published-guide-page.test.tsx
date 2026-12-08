import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { PublishedGuidePage } from '@/components/custom/published-guide-page';
import { BrowserPopUpsGuide } from '@/components/custom/browser-pop-ups-guide';
import { apiFetch } from '@/lib/api-client';
import { routerFirmwareGuide } from '@/lib/business/router-firmware-guide';
import { macbookOverheatingGuide } from '@/lib/business/macbook-overheating-guide';
import { iphoneStartupConnectivityGuide } from '@/lib/business/iphone-startup-connectivity-guide';
import { createGuidePreview } from '@/lib/business/guide-preview';

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/lib/auth-client', () => ({
  useSession: () => ({ data: null, isPending: false }),
}));

const apiFetchMock = vi.mocked(apiFetch);
const publicGuide = {
  id: 'guide-1',
  slug: 'router-connection-checks',
  title: 'Router connection checks',
  description: 'Careful checks for a home router.',
  audience: 'Home users',
  body: 'Check the modem lights.\nRestart the router.',
  sources: [{ label: 'Router support', url: 'https://support.example.test/router' }],
  isPreview: false,
  lockedLineCount: 0,
  publishedAt: '2026-11-25T10:00:00.000Z',
  updatedAt: '2026-11-25T10:00:00.000Z',
};
const publicOrigin = 'https://byteharbor.example.test';

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  apiFetchMock.mockReset().mockResolvedValue(publicGuide as never);
  apiFetchMock.mockImplementation(async (input) => {
    const path = String(input);
    if (path === '/api/guides') return { items: [publicGuide] } as never;
    if (path.startsWith('/api/guide-purchases/')) {
      return { viewAccess: true, printAccess: false } as never;
    }
    if (path.startsWith('/api/guides/')) return publicGuide as never;
    return { items: [] } as never;
  });
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('public guide page', () => {
  it('renders a published guide and its source links', async () => {
    await act(async () =>
      root.render(<PublishedGuidePage slug={publicGuide.slug} publicOrigin={publicOrigin} />),
    );
    await act(async () => Promise.resolve());

    expect(container.textContent).toContain(publicGuide.title);
    expect(container.querySelector('.bh-browser-guide-header h1')?.textContent).toBe(
      publicGuide.title,
    );
    expect(container.querySelector('.bh-wifi-lede')?.textContent).toBe(publicGuide.description);
    expect(container.querySelector('.bh-browser-guide-audience')?.textContent).toBe(
      publicGuide.audience,
    );
    expect(container.textContent).toContain('Check the modem lights. Restart the router.');
    expect(container.querySelector('a[href="https://support.example.test/router"]')).not.toBeNull();
    const requestLink = container.querySelector<HTMLAnchorElement>(
      '.bh-browser-guide-help a[href^="/request?"]',
    );
    expect(requestLink).not.toBeNull();
    const requestUrl = new URL(requestLink?.href ?? '', publicOrigin);
    expect(requestUrl.pathname).toBe('/request');
    expect(requestUrl.searchParams.get('guideTitle')).toBe(publicGuide.title);
    expect(requestUrl.searchParams.get('guideUrl')).toBe(`${publicOrigin}/${publicGuide.slug}`);
  });

  it('renders Article JSON-LD from persisted public metadata without paid guide body content', async () => {
    const persistedTitle = 'Persisted troubleshooting title';
    const persistedSummary = 'Persisted public guide summary.';
    const paidGuide = {
      ...publicGuide,
      title: 'Content endpoint title',
      description: 'Content endpoint description.',
      body: 'Public opening.\n\nPRIVATE_PAID_BODY_SECRET',
      isPreview: false,
    };
    apiFetchMock.mockImplementation(async (input) => {
      const path = String(input);
      if (path.endsWith('/metadata')) {
        return { title: persistedTitle, description: persistedSummary } as never;
      }
      if (path.startsWith('/api/guides/')) return paidGuide as never;
      return { items: [] } as never;
    });

    await act(async () => {
      root.render(<PublishedGuidePage slug={publicGuide.slug} publicOrigin={publicOrigin} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    const visibleTitle = container.querySelector('.bh-browser-guide-header h1')?.textContent;
    const visibleSummary = container.querySelector('.bh-wifi-lede')?.textContent;
    const jsonLdElement = container.querySelector('script[type="application/ld+json"]');
    expect(jsonLdElement).not.toBeNull();
    const jsonLdText = jsonLdElement?.textContent ?? '';
    const article = z
      .object({
        '@context': z.literal('https://schema.org'),
        '@type': z.literal('Article'),
        headline: z.string(),
        description: z.string(),
        url: z.string().url(),
      })
      .strict()
      .parse(JSON.parse(jsonLdText));

    expect(article).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: persistedTitle,
      description: persistedSummary,
      url: `${publicOrigin}/${publicGuide.slug}`,
    });
    expect(article.headline).toBe(visibleTitle);
    expect(article.description).toBe(visibleSummary);
    expect(jsonLdText).not.toContain('PRIVATE_PAID_BODY_SECRET');
    expect(article).not.toHaveProperty('articleBody');
  });

  it('omits Article JSON-LD when the public published metadata endpoint has no record', async () => {
    apiFetchMock.mockImplementation(async (input) => {
      if (String(input).endsWith('/metadata')) throw new Error('not_found');
      if (String(input).startsWith('/api/guides/')) return publicGuide as never;
      return { items: [] } as never;
    });

    await act(async () => {
      root.render(<PublishedGuidePage slug={publicGuide.slug} publicOrigin={publicOrigin} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.querySelector('script[type="application/ld+json"]')).toBeNull();
  });

  it('renders every router guide citation as a visible source link', async () => {
    const routerGuide = {
      ...publicGuide,
      slug: routerFirmwareGuide.slug,
      title: routerFirmwareGuide.title,
      description: routerFirmwareGuide.description,
      audience: routerFirmwareGuide.audience,
      body: routerFirmwareGuide.body,
      sources: routerFirmwareGuide.sources,
    };
    apiFetchMock.mockResolvedValue(routerGuide as never);

    await act(async () => {
      root.render(
        <PublishedGuidePage slug={routerFirmwareGuide.slug} publicOrigin={publicOrigin} />,
      );
      await Promise.resolve();
    });

    const renderedSources = Array.from(
      container.querySelectorAll<HTMLAnchorElement>('.bh-browser-guide-sources a'),
    ).map((link) => link.href);
    expect(renderedSources).toEqual(routerFirmwareGuide.sources.map(({ url }) => url));
  });

  it('shows Apple source links to anonymous readers in the MacBook public preview', async () => {
    const previewGuide = {
      ...publicGuide,
      ...macbookOverheatingGuide,
      body: macbookOverheatingGuide.body.slice(
        0,
        Math.floor(macbookOverheatingGuide.body.length * 0.25),
      ),
      isPreview: true,
      lockedLineCount: 20,
    };
    apiFetchMock.mockResolvedValue(previewGuide as never);

    await act(async () => {
      root.render(
        <PublishedGuidePage slug={macbookOverheatingGuide.slug} publicOrigin={publicOrigin} />,
      );
      await Promise.resolve();
    });

    const renderedSources = Array.from(
      container.querySelectorAll<HTMLAnchorElement>('.bh-browser-guide-sources a'),
    ).map((link) => ({ label: link.textContent, href: link.href }));
    expect(renderedSources).toEqual(
      macbookOverheatingGuide.sources.map(({ label, url }) => ({ label, href: url })),
    );
    expect(container.textContent).toContain('Stop first: when to get help');
    expect(container.textContent).toContain('$0.99 USD');
    expect(container.textContent).toContain('$1.99 USD');
  });

  it('shows iPhone first checks, data cautions, stop cues, and Apple links to signed-out readers', async () => {
    const previewGuide = {
      ...publicGuide,
      ...iphoneStartupConnectivityGuide,
      body: createGuidePreview(iphoneStartupConnectivityGuide.body).body,
      isPreview: true,
      lockedLineCount: 20,
    };
    apiFetchMock.mockResolvedValue(previewGuide as never);

    await act(async () => {
      root.render(
        <PublishedGuidePage slug={iphoneStartupConnectivityGuide.slug} publicOrigin={publicOrigin} />,
      );
      await Promise.resolve();
    });

    expect(container.textContent).toContain('screen is frozen');
    expect(container.textContent).toContain('Wi-Fi is on');
    expect(container.textContent).toContain('SOS, No Service, or Searching');
    expect(container.textContent).toContain('recent backup');
    expect(container.textContent).toContain('factory restore erases the device');
    expect(container.textContent).toContain('swollen, unusually hot, wet, smoking, or visibly damaged');
    const renderedSources = Array.from(
      container.querySelectorAll<HTMLAnchorElement>('.bh-browser-guide-sources a'),
    ).map((link) => ({ label: link.textContent, href: link.href }));
    expect(renderedSources).toEqual(
      iphoneStartupConnectivityGuide.sources.map(({ label, url }) => ({ label, href: url })),
    );
  });

  it('shows both priced purchase buttons on a signed-out published guide paywall', async () => {
    const previewGuide = {
      ...publicGuide,
      body: 'Check the modem lights.',
      sources: [],
      isPreview: true,
      lockedLineCount: 20,
    };
    apiFetchMock.mockResolvedValue(previewGuide as never);

    await act(async () => {
      root.render(<PublishedGuidePage slug={publicGuide.slug} publicOrigin={publicOrigin} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.textContent).toContain('Paid guide preview');
    expect(container.querySelector('.bh-guide-locked-lines')).not.toBeNull();
    const options = Array.from(container.querySelectorAll('.bh-guide-purchase-choice'));
    expect(options).toHaveLength(2);
    expect(options[0]?.textContent).toContain('$0.99 USD');
    expect(options[0]?.textContent).toContain('Sign in to continue online');
    expect(options[1]?.textContent).toContain('$1.99 USD');
    expect(options[1]?.textContent).toContain('instead of $0.99 USD');
    expect(options[1]?.textContent).toContain('Sign in for PDF + reader');
    expect(container.querySelectorAll('.bh-guide-paywall button')).toHaveLength(2);
  });

  it('browser pop-ups built-in guide links to its own contextual request URL', async () => {
    const popUpsGuide = {
      ...publicGuide,
      slug: 'browser-pop-ups',
      title: 'A safer way to handle unwanted browser pop-ups',
    };
    apiFetchMock.mockResolvedValue(popUpsGuide as never);

    await act(async () => root.render(<BrowserPopUpsGuide publicOrigin={publicOrigin} />));
    await act(async () => Promise.resolve());

    expect(container.querySelector('.bh-browser-guide-header h1')?.textContent).toBe(
      popUpsGuide.title,
    );
    const requestLink = container.querySelector<HTMLAnchorElement>(
      '.bh-browser-guide-help a[href^="/request?"]',
    );
    expect(requestLink).not.toBeNull();
    const requestUrl = new URL(requestLink?.href ?? '', publicOrigin);
    expect(requestUrl.pathname).toBe('/request');
    expect(requestUrl.searchParams.get('guideTitle')).toBe(popUpsGuide.title);
    expect(requestUrl.searchParams.get('guideUrl')).toBe(`${publicOrigin}/browser-pop-ups`);
  });

  it('shows the not-published state and no guide content after the public API returns not_found', async () => {
    apiFetchMock.mockRejectedValue(
      Object.assign(new Error('Not found'), { cause: { error: 'not_found' } }),
    );

    await act(async () =>
      root.render(<PublishedGuidePage slug={publicGuide.slug} publicOrigin={publicOrigin} />),
    );
    await act(async () => Promise.resolve());

    expect(container.textContent).toContain('Guide not found');
    expect(container.textContent).toContain('This guide is not published.');
    expect(container.textContent).not.toContain(publicGuide.body);
    expect(container.textContent).not.toContain(publicGuide.description);
    expect(container.querySelector('a[href="/guides"]')).not.toBeNull();
  });
});
