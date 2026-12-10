import { describe, expect, it } from 'vitest';
import { macbookStartupWifiGuide } from '@/lib/business/macbook-startup-wifi-guide';
import { createGuidePreview } from '@/lib/business/guide-preview';

describe('MacBook startup and Wi-Fi troubleshooting guide', () => {
  it('keeps the signed-out preview useful for both issue paths', () => {
    const preview = createGuidePreview(macbookStartupWifiGuide.body);

    expect(preview.body).toContain('Stop for smoke, sparks, swelling, unusual heat');
    expect(preview.body).toContain('MacBook will not turn on');
    expect(preview.body).toContain('MacBook Wi-Fi problem');
    expect(preview.body).toContain('another device on that same Wi-Fi');
  });

  it('keeps the advice MacBook-specific, safe, and distinct from the other MacBook guides', () => {
    const body = macbookStartupWifiGuide.body.toLowerCase();

    expect(macbookStartupWifiGuide.slug).toBe('macbook-startup-wifi-troubleshooting');
    expect(body).toContain('compatible power adapter');
    expect(body).toContain('apple silicon and intel models');
    expect(body).toContain('contact the network administrator or internet provider');
    for (const stopCue of [
      'smoke',
      'sparks',
      'swollen case',
      'unusual heat',
      'liquid',
      'physical damage',
      'unsafe power equipment',
      'opening or forcing',
      'Apple Authorized Service Provider',
      'your IT administrator',
    ]) {
      expect(body).toContain(stopCue.toLowerCase());
    }
    expect(body).not.toMatch(/camera|keyboard|trackpad/);
    expect(body.indexOf('before any recovery or reset')).toBeLessThan(
      body.indexOf('erase, restore, reinstall, or network reset'),
    );
  });

  it('uses labeled, unique HTTPS Apple Support links', () => {
    const sources = macbookStartupWifiGuide.sources;
    const urls = sources.map((source) => source.url);

    expect(sources.length).toBeGreaterThanOrEqual(5);
    expect(new Set(urls).size).toBe(urls.length);
    for (const source of sources) {
      expect(source.label).toContain('Apple Support');
      expect(source.url).toMatch(/^https:\/\/support\.apple\.com\//);
    }
  });
});
