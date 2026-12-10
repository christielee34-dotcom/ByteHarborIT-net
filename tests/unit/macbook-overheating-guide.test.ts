import { describe, expect, it } from 'vitest';
import { macbookOverheatingGuide } from '@/lib/business/macbook-overheating-guide';

describe('MacBook overheating guide', () => {
  it('uses Apple-specific safe checks and conservative escalation wording', () => {
    const { body, sources } = macbookOverheatingGuide;

    for (const detail of [
      'stable, hard, flat surface',
      'ventilation openings and keyboard unobstructed',
      '50–95°F (10–35°C)',
      'Install available macOS software updates',
      'Activity Monitor',
      'CPU tab',
      'normal part of cooling',
      'close and reopen the lid or restart',
      'too hot to hold comfortably',
      'burnt or burning smell',
      'shuts down unexpectedly',
      'fan continues running persistently',
      'not Apple-published danger thresholds',
    ]) {
      expect(body).toContain(detail);
    }

    expect(body).toMatch(/do not open or disassemble/i);
    expect(body).toMatch(/do not open or disassemble the MacBook, use compressed air/i);
    expect(body).toMatch(/do not open or disassemble the MacBook, use compressed air, or install third-party apps/i);
    expect(body).not.toMatch(/^\s*(?:open or disassemble|use compressed air|install third-party apps)\b/im);
    expect(sources).toEqual([
      {
        label: 'Keep your Mac laptop within acceptable operating temperatures - Apple Support',
        url: 'https://support.apple.com/en-us/102336',
      },
      {
        label: 'About fans and fan noise in your Apple product - Apple Support',
        url: 'https://support.apple.com/en-us/101576',
      },
    ]);
  });
});
