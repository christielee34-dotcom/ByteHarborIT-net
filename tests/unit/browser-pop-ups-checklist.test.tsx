import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BrowserPopUpsGuide } from '@/components/custom/browser-pop-ups-guide';
import { StepChecklist } from '@/components/custom/step-checklist';
import { apiFetch } from '@/lib/api-client';
import { browserPopUpsChecklist, browserPopUpsGuide } from '@/lib/business/browser-pop-ups-guide';

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));

const apiFetchMock = vi.mocked(apiFetch);
const guideResponse = {
  ...browserPopUpsGuide,
  id: browserPopUpsGuide.slug,
  publishedAt: '2026-11-27T10:00:00.000Z',
  updatedAt: '2026-11-27T10:00:00.000Z',
};
const publicOrigin = 'https://byteharbor.example.test';

function installLocalStorageMock() {
  const entries = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return entries.size;
    },
    clear() {
      entries.clear();
    },
    getItem(key) {
      return entries.get(key) ?? null;
    },
    key(index) {
      return [...entries.keys()][index] ?? null;
    },
    removeItem(key) {
      entries.delete(key);
    },
    setItem(key, value) {
      entries.set(key, String(value));
    },
  };
  Object.defineProperty(window, 'localStorage', { configurable: true, value: storage });
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  installLocalStorageMock();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  window.localStorage.removeItem('byteharbor:guide-checklist:wifi-help');
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  apiFetchMock.mockReset().mockResolvedValue(guideResponse as never);
});

afterEach(async () => {
  await act(async () => root.unmount());
  window.localStorage.removeItem('byteharbor:guide-checklist:wifi-help');
  container.remove();
  vi.unstubAllGlobals();
});

describe('browser pop-ups guide checklist', () => {
  it('provides ordered, concise actions for safety, each browser, extensions, updates, and cautious reset', () => {
    expect(browserPopUpsChecklist).toHaveLength(9);
    expect(browserPopUpsChecklist.map((check) => check.title)).toEqual([
      'Safely close the unsolicited alert',
      'Identify what is appearing',
      'Check pop-ups and notifications in Google Chrome',
      'Check pop-ups and notifications in Microsoft Edge',
      'Check pop-ups and notifications in Mozilla Firefox',
      'Check pop-ups and notifications in Safari on Mac',
      'Review unfamiliar or unneeded extensions',
      'Update the browser',
      'Only then consider a reset or affected-site data removal',
    ]);

    expect(browserPopUpsChecklist[0]?.text).toMatch(/do not click links, call numbers, download files/i);
    expect(browserPopUpsChecklist[0]?.text).toMatch(/credentials or payment details, or grant remote access/i);
    expect(browserPopUpsChecklist[1]?.text).toMatch(/pop-up window or tab.*website notification.*device permission prompt/i);

    const browserChecks = browserPopUpsChecklist.slice(2, 6);
    for (const check of browserChecks) {
      expect(check.text).toMatch(/pop-ups?/i);
      expect(check.text).toMatch(/notifications?/i);
      expect(check.text).toMatch(/approximate menu paths/i);
    }
    expect(browserPopUpsChecklist[2]?.title).toContain('Google Chrome');
    expect(browserPopUpsChecklist[2]?.text).toMatch(/allowed list.*Allow to Block/i);
    expect(browserPopUpsChecklist[3]?.title).toContain('Microsoft Edge');
    expect(browserPopUpsChecklist[3]?.text).toMatch(/pop-up blocking.*allowed sites.*notifications/i);
    expect(browserPopUpsChecklist[4]?.title).toContain('Mozilla Firefox');
    expect(browserPopUpsChecklist[4]?.text).toMatch(/exceptions.*block unwanted site notifications.*Permissions/i);
    expect(browserPopUpsChecklist[5]?.title).toContain('Safari on Mac');
    expect(browserPopUpsChecklist[5]?.text).toMatch(/Pop-up Windows.*Safari website notifications.*macOS Notifications/i);
    expect(browserPopUpsChecklist[6]?.text).toMatch(/workplace administrator before changing a required extension/i);
    expect(browserPopUpsChecklist[7]?.text).toMatch(/Chrome, Edge, Firefox, or Safari/i);
    expect(browserPopUpsChecklist[8]?.text).toMatch(/only if the problem remains after permissions, extensions, and updates/i);
    expect(browserPopUpsChecklist[8]?.text).toMatch(/Save your work.*read the confirmation/i);
    expect(browserPopUpsChecklist[8]?.text).toMatch(/signed out/i);
    expect(browserPopUpsChecklist[8]?.text).toMatch(/Avoid Remove All/i);
  });

  it('persists only the configured guide scope and resets its saved marks', async () => {
    await act(async () =>
      root.render(<StepChecklist checks={browserPopUpsChecklist} storageScope="wifi-help" />),
    );

    const checkboxes = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'));
    expect(checkboxes).toHaveLength(browserPopUpsChecklist.length);
    expect(checkboxes.every((checkbox) => !checkbox.checked)).toBe(true);
    expect(container.textContent).toContain('saved in this browser only');
    expect(container.textContent).toContain('not sent to ByteHarbor');

    const first = checkboxes[0];
    const third = checkboxes[2];
    if (!first || !third) throw new Error('Missing checklist controls');
    expect(first.labels?.[0]?.textContent).toContain('I tried this step');
    expect(first.type).toBe('checkbox');
    expect(first.tabIndex).toBe(0);
    first.focus();
    expect(document.activeElement).toBe(first);

    await act(async () => {
      third.click();
    });
    expect(first.checked).toBe(false);
    expect(third.checked).toBe(true);

    await act(async () => {
      first.click();
    });
    expect(first.checked).toBe(true);
    expect(third.checked).toBe(true);

    await act(async () => {
      first.click();
    });
    expect(first.checked).toBe(false);
    expect(third.checked).toBe(true);
    expect(window.localStorage.getItem('byteharbor:guide-checklist:wifi-help')).toBe(
      '{"03":true}',
    );

    await act(async () => root.unmount());
    root = createRoot(container);
    await act(async () =>
      root.render(<StepChecklist checks={browserPopUpsChecklist} storageScope="wifi-help" />),
    );
    const restored = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'));
    expect(restored[0]?.checked).toBe(false);
    expect(restored[2]?.checked).toBe(true);

    const resetButton = container.querySelector<HTMLButtonElement>('.bh-wifi-checklist-reset');
    if (!resetButton) throw new Error('Missing checklist reset control');
    await act(async () => resetButton.click());
    expect(window.localStorage.getItem('byteharbor:guide-checklist:wifi-help')).toBeNull();
    expect(restored.every((checkbox) => !checkbox.checked)).toBe(true);
    expect(container.querySelector('output')?.textContent).toContain(
      'All saved checklist marks were cleared',
    );
  });

  it('renders the full public safety guidance, official sources, and expert-help request beside the checklist', async () => {
    await act(async () => root.render(<BrowserPopUpsGuide publicOrigin={publicOrigin} />));
    await act(async () => Promise.resolve());

    const text = container.textContent ?? '';
    for (const requiredText of [
      'Do not click links, call numbers, download files, enter credentials or payment details, or grant remote access',
      'close its tab or quit the browser',
      'Do not download third-party cleanup software',
      'alert demands remote access, payment, or credentials',
      'unfamiliar redirects or unexpected browser changes',
      'contact it using a trusted number or website you already have',
      'work-managed device',
      'contact your bank or card issuer',
      'ReportFraud.ftc.gov',
      'trusted support for your device or ask a qualified professional',
      'Menu names can change by version, language, or device',
      'Paths marked approximate were identified as unverified',
    ]) {
      expect(text).toContain(requiredText);
    }

    expect(container.querySelector('#safe-checklist')).not.toBeNull();
    expect(container.querySelector('.bh-browser-guide-article')).not.toBeNull();
    for (const source of browserPopUpsGuide.sources) {
      expect(container.querySelector(`a[href="${source.url}"]`)?.textContent).toBe(source.label);
    }

    const requestLink = container.querySelector<HTMLAnchorElement>(
      '.bh-browser-guide-help a[href^="/request?"]',
    );
    expect(requestLink).not.toBeNull();
    const requestUrl = new URL(requestLink?.href ?? '', publicOrigin);
    expect(requestUrl.pathname).toBe('/request');
    expect(requestUrl.searchParams.get('guideTitle')).toBe(browserPopUpsGuide.title);
    expect(requestUrl.searchParams.get('guideUrl')).toBe(`${publicOrigin}/browser-pop-ups`);

    const allChecks = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'));
    await act(async () => {
      for (const checkbox of allChecks) checkbox.click();
    });
    expect(allChecks.every((checkbox) => checkbox.checked)).toBe(true);
    expect(container.textContent).not.toMatch(/issue resolved|problem resolved|all done|successfully fixed/i);
    expect(apiFetchMock).toHaveBeenCalledTimes(1);
    expect(apiFetchMock).toHaveBeenCalledWith('/api/guides/browser-pop-ups', expect.any(Object));
  });
});
