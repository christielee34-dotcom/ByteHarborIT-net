import { describe, expect, it } from 'vitest';
import { builtInGuides } from '@/lib/business/guide-directory';
import { builtInGuideContent } from '@/lib/business/built-in-guide-content';
import { laptopChargingGuide } from '@/lib/business/laptop-charging-guide';

describe('customer-facing laptop charging guide', () => {
  it('is available from the troubleshooting directory and has immediate safety cues', () => {
    expect(builtInGuides.some((guide) => guide.href === '/laptop-wont-charge')).toBe(true);
    expect(builtInGuideContent['laptop-wont-charge']).toEqual(laptopChargingGuide);
    expect(laptopChargingGuide.body).toContain("ByteHarbor's IT Consulting and DIY troubleshooting tips");
    expect(laptopChargingGuide.body).toContain('Stop first if you see a safety warning');
    expect(laptopChargingGuide.body).toContain('battery or case is swollen');
    expect(laptopChargingGuide.body).toContain('smoke, sparks, unusual heat, or a burning smell');
    expect(laptopChargingGuide.body).toContain('Stop and arrange service');
  });

  it('keeps Apple findings scoped to MacBook and links the official source', () => {
    expect(laptopChargingGuide.body).toContain('## Apple MacBook only');
    expect(laptopChargingGuide.body).toContain('Battery Health');
    expect(laptopChargingGuide.body).toContain('low-wattage adapter');
    expect(laptopChargingGuide.body).toContain('50° to 95° F (10° to 35° C)');
    expect(laptopChargingGuide.body).toContain('macOS and firmware updates');
    expect(laptopChargingGuide.sources.some((source) => source.url.includes('support.apple.com'))).toBe(
      true,
    );
  });

  it('keeps Surface checks and the 20-second restart specific to Microsoft Surface', () => {
    expect(laptopChargingGuide.body).toContain('## Microsoft Surface only');
    expect(laptopChargingGuide.body).toContain('another working outlet');
    expect(laptopChargingGuide.body).toContain('Surface Connect supply\'s USB port is empty');
    expect(laptopChargingGuide.body).toContain('high-power accessories');
    expect(laptopChargingGuide.body).toContain('connector LED should light');
    expect(laptopChargingGuide.body).toContain('hold the power button for 20 seconds');
    expect(laptopChargingGuide.body).toContain('support.microsoft.com/en-us/surface/battery/');
  });

  it('preserves HP’s distinct waits and model-specific Windows diagnostics', () => {
    expect(laptopChargingGuide.body).toContain('## HP notebook only');
    expect(laptopChargingGuide.body).toContain('30 minutes before pressing the power button');
    expect(laptopChargingGuide.body).toContain('1 to 2 hours before continuing');
    expect(laptopChargingGuide.body).toContain('Windows Update');
    expect(laptopChargingGuide.body).toContain('restoring UEFI BIOS defaults');
    expect(laptopChargingGuide.body).toContain('Battery Test in the HP app');
    expect(laptopChargingGuide.body).toContain('support.hp.com/nz-en/document/ish_2190971-1693222-16');
  });

  it('describes Lenovo’s 95–100% threshold as normal and omits unverified reset advice', () => {
    expect(laptopChargingGuide.body).toContain('## Lenovo ThinkPad only');
    expect(laptopChargingGuide.body).toContain('95% to 100%');
    expect(laptopChargingGuide.body).toContain('working as designed');
    expect(laptopChargingGuide.body).toContain('Battery Threshold option');
    expect(laptopChargingGuide.body).toContain('support.lenovo.com/uu/en/solutions/HT514263');
    expect(laptopChargingGuide.body).not.toContain('unverified');
    expect(laptopChargingGuide.body).not.toContain('remove the AC adapter for 1 hour');
  });
});
