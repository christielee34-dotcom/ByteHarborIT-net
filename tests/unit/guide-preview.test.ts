import { describe, expect, it } from 'vitest';
import { browserPopUpsGuide } from '@/lib/business/browser-pop-ups-guide';
import { builtInGuideContent } from '@/lib/business/built-in-guide-content';
import { computerPowerStartupGuide } from '@/lib/business/computer-power-startup-guide';
import { externalMonitorGuide } from '@/lib/business/external-monitor-guide';
import { createGuidePreview, GUIDE_PREVIEW_VISIBLE_PERCENT } from '@/lib/business/guide-preview';
import { laptopChargingGuide } from '@/lib/business/laptop-charging-guide';
import { macbookOverheatingGuide } from '@/lib/business/macbook-overheating-guide';
import { printerPaperJamGuide } from '@/lib/business/printer-paper-jam-guide';
import { routerFirmwareGuide } from '@/lib/business/router-firmware-guide';
import { videoCallAudioGuide } from '@/lib/business/video-call-audio-guide';

const customerGuides = [
  ...Object.values(builtInGuideContent),
  browserPopUpsGuide,
  computerPowerStartupGuide,
  externalMonitorGuide,
  laptopChargingGuide,
  macbookOverheatingGuide,
  printerPaperJamGuide,
  routerFirmwareGuide,
  videoCallAudioGuide,
];

const uniqueGuides = Array.from(new Map(customerGuides.map((guide) => [guide.slug, guide])).values());

describe('paid guide previews', () => {
  it.each(uniqueGuides.map((guide) => [guide.slug, guide] as const))(
    'keeps %s at or below the public preview limit and out of the hidden body',
    (_slug, guide) => {
      const preview = createGuidePreview(guide.body);
      const maximumVisibleLength = Math.floor(
        (guide.body.length * GUIDE_PREVIEW_VISIBLE_PERCENT) / 100,
      );

      expect(preview.body.length).toBeGreaterThan(0);
      expect(preview.body.length).toBeLessThanOrEqual(maximumVisibleLength);
      expect(preview.lockedLineCount).toBeGreaterThanOrEqual(12);
      expect(preview.body).toBe(guide.body.slice(0, preview.body.length));
      expect(preview.body).not.toContain(guide.body.slice(-60));
    },
  );

  it('retains the laptop guide introduction and immediate safety content in its preview', () => {
    const preview = createGuidePreview(laptopChargingGuide.body);

    expect(preview.body).toContain("These external steps are part of ByteHarbor's IT Consulting");
    expect(preview.body).toContain('Stop first if you see a safety warning');
    expect(preview.body).toContain('battery or case is swollen');
    expect(preview.body).not.toContain('## HP notebook only');
  });
});
