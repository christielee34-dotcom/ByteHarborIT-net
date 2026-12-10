import { describe, expect, it } from 'vitest';
import { ipadStartupConnectivityGuide } from '@/lib/business/ipad-startup-connectivity-guide';
import { createGuidePreview } from '@/lib/business/guide-preview';

describe('iPad startup, frozen-screen, and connectivity guide', () => {
  it('uses the requested public identity and covers the three issue paths', () => {
    const { slug, title, audience, body } = ipadStartupConnectivityGuide;

    expect(slug).toBe('ipad-startup-connectivity-troubleshooting');
    expect(title).toBe('iPad startup, frozen-screen, and connectivity troubleshooting');
    expect(audience).toBe('iPad owners');
    expect(body).toContain('IT Consulting and DIY troubleshooting tips');
    expect(body).toContain('iPad will not start or the whole screen is frozen');
    expect(body).toContain('Wi-Fi will not connect');
    expect(body).toContain('Cellular data or service is unavailable');
    expect(body).toContain('Wi-Fi + Cellular');
  });

  it('keeps low-risk first checks, data cautions, stop cues, and escalation in the signed-out preview', () => {
    const preview = createGuidePreview(ipadStartupConnectivityGuide.body).body;

    expect(preview).toContain('Settings > Wi-Fi');
    expect(preview).toContain('Airplane Mode on for 15 seconds');
    expect(preview).toContain('Home + Top');
    expect(preview).toContain('save or sync open work');
    expect(preview).toContain('recent backup');
    expect(preview).toContain('Do not erase or restore as a first step');
    expect(preview).toContain('For swelling, unusual heat, liquid, smoke, visible damage');
    expect(preview).toContain('network administrator or internet provider');
    expect(preview).toContain('contact the carrier first');
    expect(preview).toContain('Work- or school-managed iPads');
  });

  it('uses model-specific Apple restart steps and explains the data impact before recovery or reset advice', () => {
    const { body } = ipadStartupConnectivityGuide;

    expect(body).toContain('without a Home button');
    expect(body).toContain('with a Home button');
    expect(body).toContain('force restart does not erase your data');
    expect(body).toContain('Restore reinstalls iPadOS and erases all data');
    expect(body).toContain('Reset Network Settings removes Wi-Fi networks and passwords plus cellular, VPN, and APN settings');
    expect(body.indexOf('Before choosing Restore, verify that a recent backup exists')).toBeLessThan(
      body.indexOf('Restore reinstalls iPadOS and erases all data'),
    );
    expect(body).toContain('Update first when offered');
  });

  it('links each cited Apple Support source beside relevant advice and in the visible source list', () => {
    const { body, sources } = ipadStartupConnectivityGuide;

    expect(sources.length).toBeGreaterThanOrEqual(6);
    for (const source of sources) {
      expect(source.url).toMatch(/^https:\/\/support\.apple\.com\//);
      expect(body).toContain(source.url);
    }
    expect(sources.map((source) => source.url)).toEqual(
      expect.arrayContaining([
        'https://support.apple.com/en-us/102642',
        'https://support.apple.com/en-us/111786',
        'https://support.apple.com/en-us/118426',
        'https://support.apple.com/en-us/119858',
      ]),
    );
  });
});
