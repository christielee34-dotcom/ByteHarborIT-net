import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuideReader } from '@/components/custom/published-guide-page';
import { browserPopUpsGuide } from '@/lib/business/browser-pop-ups-guide';
import { bluetoothConnectionGuide } from '@/lib/business/bluetooth-connection-guide';
import { builtInGuideContent } from '@/lib/business/built-in-guide-content';
import { computerPowerStartupGuide } from '@/lib/business/computer-power-startup-guide';
import { externalMonitorGuide } from '@/lib/business/external-monitor-guide';
import { createGuidePreview } from '@/lib/business/guide-preview';
import { laptopChargingGuide } from '@/lib/business/laptop-charging-guide';
import { printerPaperJamGuide } from '@/lib/business/printer-paper-jam-guide';
import { routerFirmwareGuide } from '@/lib/business/router-firmware-guide';
import { videoCallAudioGuide } from '@/lib/business/video-call-audio-guide';
import { apiFetch } from '@/lib/api-client';

const navigation = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: navigation.push }) }));
vi.mock('@/lib/auth-client', () => ({ useSession: () => ({ data: null, isPending: false }) }));
vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));

const apiFetchMock = vi.mocked(apiFetch);
const customerGuides = [
  bluetoothConnectionGuide,
  ...Object.values(builtInGuideContent),
  browserPopUpsGuide,
  computerPowerStartupGuide,
  externalMonitorGuide,
  laptopChargingGuide,
  printerPaperJamGuide,
  routerFirmwareGuide,
  videoCallAudioGuide,
];
const uniqueGuides = Array.from(new Map(customerGuides.map((guide) => [guide.slug, guide])).values());
const publicOrigin = 'https://byteharbor.example.test';

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  apiFetchMock.mockReset();
  navigation.push.mockReset();
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('customer guide reader preview', () => {
  it.each(uniqueGuides.map((guide) => guide.slug))(
    'renders a partial paywall for %s without rendering the hidden guide body',
    async (slug) => {
      const source = uniqueGuides.find((guide) => guide.slug === slug);
      if (!source) throw new Error(`Missing guide fixture for ${slug}`);
      const preview = createGuidePreview(source.body);
      const guide = {
        slug: source.slug,
        title: source.title,
        description: source.description,
        audience: source.audience,
        body: preview.body,
        sources: [],
        isPreview: true,
        lockedLineCount: preview.lockedLineCount,
      };

      await act(async () =>
        root.render(<GuideReader guide={guide} publicOrigin={publicOrigin} />),
      );

      expect(container.querySelector('h1')?.textContent).toBe(source.title);
      expect(container.textContent).toContain('Paid guide preview');
      expect(container.textContent).toContain('Sign in to continue online');
      expect(container.textContent).toContain('Sign in for PDF + reader');
      expect(container.textContent).toContain('Open and read online · $0.99 USD');
      expect(container.textContent).toContain(
        'PDF download or print + full online reader · $1.99 USD',
      );
      expect(container.textContent).not.toContain(source.body.slice(-60));
      const lockedArea = container.querySelector('.bh-guide-locked-lines');
      expect(lockedArea).not.toBeNull();
      expect(lockedArea?.getAttribute('style')).toContain('min-height:');
      expect(container.querySelectorAll('.bh-browser-guide-sources a')).toHaveLength(0);
      expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(0);
    },
  );

  it('renders official Bluetooth source links beside an unpaid partial preview', async () => {
    const preview = createGuidePreview(bluetoothConnectionGuide.body);
    const guide = {
      ...bluetoothConnectionGuide,
      body: preview.body,
      isPreview: true,
      lockedLineCount: preview.lockedLineCount,
    };

    await act(async () => root.render(<GuideReader guide={guide} publicOrigin={publicOrigin} />));

    expect(container.querySelector('h1')?.textContent).toBe(bluetoothConnectionGuide.title);
    for (const source of bluetoothConnectionGuide.sources) {
      const link = container.querySelector<HTMLAnchorElement>(
        `.bh-browser-guide-sources a[href="${source.url}"]`,
      );
      expect(link?.textContent).toBe(source.label);
    }
    expect(container.textContent).not.toContain(bluetoothConnectionGuide.body.slice(-60));
  });

  it('keeps the grey lock region proportional for long published guides', async () => {
    const fullBody = 'Sample troubleshooting content. '.repeat(625);
    const preview = createGuidePreview(fullBody);
    const guide = {
      slug: 'long-published-guide',
      title: 'Long published guide',
      description: 'A published guide with a longer body.',
      audience: 'Readers',
      body: preview.body,
      sources: [],
      isPreview: true,
      lockedLineCount: preview.lockedLineCount,
    };

    await act(async () => root.render(<GuideReader guide={guide} publicOrigin={publicOrigin} />));

    const lockedArea = container.querySelector('.bh-guide-locked-lines') as HTMLDivElement | null;
    expect(preview.body.length / fullBody.length).toBeLessThanOrEqual(0.25);
    expect(preview.lockedLineCount).toBeGreaterThan(96);
    expect(lockedArea?.style.minHeight).toBe(`${preview.lockedLineCount * 1.2}rem`);
  });
});
