import { describe, expect, it } from 'vitest';
import { iphoneChargingGuide } from '@/lib/business/iphone-charging-guide';
import { createGuidePreview } from '@/lib/business/guide-preview';
import { iphoneStartupConnectivityGuide } from '@/lib/business/iphone-startup-connectivity-guide';

describe('iPhone startup and connectivity guide', () => {
  it('covers startup, frozen-screen, Wi-Fi, cellular, data-preservation, and escalation checks', () => {
    const { body } = iphoneStartupConnectivityGuide;
    const preview = createGuidePreview(body).body;

    expect(iphoneStartupConnectivityGuide.slug).toBe(
      'iphone-startup-connectivity-troubleshooting',
    );
    expect(body).toContain('iPhone will not start or the screen is frozen');
    expect(body).toContain('Wi-Fi will not connect');
    expect(body).toContain('Cellular service or data is unavailable');
    expect(body).toContain('Protect your information before changing settings');
    expect(body).toContain('Do not start with **Reset Network Settings**');
    expect(body).toContain('Stop and get help');
    expect(preview).toContain('screen is frozen');
    expect(preview).toContain('Wi-Fi is on');
    expect(preview).toContain('Airplane Mode on for at least 15 seconds');
    expect(preview).toContain('recent backup');
    expect(preview).toContain('factory restore erases the device');
    expect(preview).toContain('Stop if the phone is swollen');
  });

  it('keeps the new article distinct from the existing iPhone charging guide', () => {
    const body = iphoneStartupConnectivityGuide.body.toLowerCase();
    expect(iphoneStartupConnectivityGuide.body).not.toBe(iphoneChargingGuide.body);
    expect(body).not.toContain('charging port');
    expect(body).not.toContain('liquid-detection alert');
    expect(body).not.toContain('charging on hold');
    expect(body).not.toContain('leave the connected iphone charging');
  });

  it('links each Apple Support source beside the advice it supports', () => {
    const { body, sources } = iphoneStartupConnectivityGuide;
    expect(sources.length).toBeGreaterThanOrEqual(5);
    for (const source of sources) {
      expect(source.url).toMatch(/^https:\/\/support\.apple\.com\//);
      expect(body).toContain(source.url);
    }
    expect(body).toContain('https://support.apple.com/en-us/118107');
  });
});
