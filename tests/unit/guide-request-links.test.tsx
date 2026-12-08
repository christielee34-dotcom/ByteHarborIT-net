import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import WifiHelpPage from '@/app/(custom)/wifi-help/page';
import SlowComputerHelpPage from '@/app/(custom)/slow-computer-help/page';
import PrinterHelpPage from '@/app/(custom)/printer-help/page';

vi.mock('@/lib/site', () => ({ siteUrl: 'https://byteharbor.example.test' }));

const publicOrigin = 'https://byteharbor.example.test';
const builtInPages: Array<{
  path: string;
  title: string;
  page: ComponentType;
}> = [
  {
    path: '/wifi-help',
    title: 'Wi-Fi trouble? Start with the safe checks.',
    page: WifiHelpPage,
  },
  {
    path: '/slow-computer-help',
    title: 'Computer running slowly? Start with safe checks.',
    page: SlowComputerHelpPage,
  },
  {
    path: '/printer-help',
    title: 'Printer not connecting? Start with the safe checks.',
    page: PrinterHelpPage,
  },
];

describe('built-in guide request links', () => {
  it.each(builtInPages)('$path sends the displayed title and public URL', ({ path, title, page }) => {
    const html = renderToStaticMarkup(createElement(page));
    const document = new DOMParser().parseFromString(html, 'text/html');
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="/request?"]'));

    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      const destination = new URL(link.getAttribute('href') ?? '', publicOrigin);
      expect(destination.pathname).toBe('/request');
      expect(destination.searchParams.get('guideTitle')).toBe(title);
      expect(destination.searchParams.get('guideUrl')).toBe(`${publicOrigin}${path}`);
    }
  });
});
