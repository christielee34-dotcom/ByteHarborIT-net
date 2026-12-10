import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuideDirectory } from '@/components/custom/guide-directory';
import { apiFetch } from '@/lib/api-client';
import { builtInGuides } from '@/lib/business/guide-directory';
import { browserPopUpsGuide } from '@/lib/business/browser-pop-ups-guide';
import { bluetoothConnectionGuide } from '@/lib/business/bluetooth-connection-guide';
import { externalMonitorGuide } from '@/lib/business/external-monitor-guide';
import { routerFirmwareGuide } from '@/lib/business/router-firmware-guide';
import { videoCallAudioGuide } from '@/lib/business/video-call-audio-guide';

const navigation = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: navigation.push }) }));
vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));

const apiFetchMock = vi.mocked(apiFetch);
const publishedGuides = [
  bluetoothConnectionGuide,
  browserPopUpsGuide,
  videoCallAudioGuide,
  externalMonitorGuide,
  routerFirmwareGuide,
].map((guide) => ({
  id: guide.slug,
  slug: guide.slug,
  title: guide.title,
  description: guide.description,
  audience: guide.audience,
  publishedAt: '2026-11-25T10:00:00.000Z',
}));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  navigation.push.mockReset();
  container = document.createElement('div');
  root = createRoot(container);
  apiFetchMock.mockReset().mockResolvedValue({ items: publishedGuides } as never);
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

async function renderDirectory() {
  await act(async () => root.render(<GuideDirectory guides={builtInGuides} />));
  await act(async () => Promise.resolve());
}

function topicButton(label: string): HTMLButtonElement {
  const button = Array.from(container.querySelectorAll('button')).find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  if (!(button instanceof HTMLButtonElement)) throw new Error(`Missing topic button: ${label}`);
  return button;
}

function setSearch(value: string) {
  const input = container.querySelector<HTMLInputElement>('#guide-search-input');
  if (!input) throw new Error('Missing guide search input');
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function clickButton(label: string) {
  act(() => topicButton(label).click());
}

it('finds the published Bluetooth guide by topic and stated audience', async () => {
  await renderDirectory();

  setSearch('Bluetooth US individuals and small businesses');

  expect(container.querySelectorAll('.bh-guide-directory-card')).toHaveLength(1);
  expect(container.textContent).toContain(bluetoothConnectionGuide.title);
  expect(container.textContent).toContain(bluetoothConnectionGuide.audience);
  expect(container.querySelector('a[href="/bluetooth-connection-help"]')).not.toBeNull();
});

describe('guide directory filters', () => {
  it('filters every current topic and preserves search when either criterion is cleared', async () => {
    await renderDirectory();

    const topicDestinations = [
      ['Wi-Fi', '/wifi-help'],
      ['Printers', '/printer-help'],
      ['Pop-ups', '/browser-pop-ups'],
      ['Battery & charging', '/laptop-wont-charge'],
      ['Video-call audio', '/video-call-audio-troubleshooting'],
      ['External monitors', '/external-monitor-not-detected'],
      ['Slow computers', '/slow-computer-help'],
      ['Bluetooth', '/bluetooth-connection-help'],
      ['Router firmware', '/router-firmware-help'],
    ];

    for (const [topic, destination] of topicDestinations) {
      if (!topic || !destination) throw new Error('Invalid topic destination fixture');
      clickButton(topic);
      expect(container.querySelectorAll('.bh-guide-directory-card')).toHaveLength(1);
      expect(container.querySelector(`a[href="${destination}"]`)).not.toBeNull();
    }

    setSearch('model-aware checks');
    expect(container.querySelectorAll('.bh-guide-directory-card')).toHaveLength(1);
    expect(container.querySelector('a[href="/router-firmware-help"]')).not.toBeNull();

    act(() => {
      Array.from(container.querySelectorAll('button'))
        .find((button) => button.textContent?.trim() === 'Clear')
        ?.click();
    });
    expect(topicButton('Router firmware').getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('a[href="/router-firmware-help"]')).not.toBeNull();

    setSearch('model-aware checks');
    clickButton('All topics');
    expect(container.querySelector<HTMLInputElement>('#guide-search-input')?.value).toBe(
      'model-aware checks',
    );
    expect(container.querySelector('a[href="/router-firmware-help"]')).not.toBeNull();

    setSearch('small businesses');
    expect(container.querySelectorAll('.bh-guide-directory-card').length).toBeGreaterThan(1);
  });

  it('waits for published guides before showing no matches and recovers when criteria clear', async () => {
    let resolveRequest: ((value: unknown) => void) | undefined;
    apiFetchMock.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }) as never,
    );
    await act(async () => root.render(<GuideDirectory guides={builtInGuides} />));

    setSearch('no guide has this phrase');
    expect(container.textContent).toContain('Checking published guides…');
    expect(container.textContent).not.toContain('No troubleshooting guides match these filters.');

    await act(async () => {
      resolveRequest?.({ items: publishedGuides });
      await Promise.resolve();
    });
    expect(container.textContent).toContain('No troubleshooting guides match these filters.');

    act(() => {
      Array.from(container.querySelectorAll('button'))
        .find((button) => button.textContent?.trim() === 'Clear')
        ?.click();
    });
    expect(container.textContent).not.toContain('No troubleshooting guides match these filters.');
    expect(container.querySelector('a[href="/wifi-help"]')).not.toBeNull();

    clickButton('Printers');
    setSearch('external monitor');
    expect(container.textContent).toContain('No troubleshooting guides match these filters.');

    clickButton('All topics');
    expect(container.querySelector<HTMLInputElement>('#guide-search-input')?.value).toBe(
      'external monitor',
    );
    expect(container.querySelector('a[href="/external-monitor-not-detected"]')).not.toBeNull();
  });

  it('does not show a successful-empty state when published-guide loading fails', async () => {
    apiFetchMock.mockRejectedValue(new Error('network unavailable'));
    await renderDirectory();

    clickButton('External monitors');

    expect(container.textContent).toContain('Published guides could not be loaded.');
    expect(container.textContent).not.toContain('No troubleshooting guides match these filters.');
  });
});
