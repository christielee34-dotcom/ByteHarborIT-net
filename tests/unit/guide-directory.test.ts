import { describe, expect, it } from 'vitest';
import { browserPopUpsGuide } from '@/lib/business/browser-pop-ups-guide';
import { bluetoothConnectionGuide } from '@/lib/business/bluetooth-connection-guide';
import {
  builtInGuides,
  classifyPublishedGuide,
  filterGuideDirectory,
  type GuideTopicLabel,
  type SearchableGuide,
} from '@/lib/business/guide-directory';
import { externalMonitorGuide } from '@/lib/business/external-monitor-guide';
import { iphoneStartupConnectivityGuide } from '@/lib/business/iphone-startup-connectivity-guide';
import { ipadStartupConnectivityGuide } from '@/lib/business/ipad-startup-connectivity-guide';
import { routerFirmwareGuide } from '@/lib/business/router-firmware-guide';
import { videoCallAudioGuide } from '@/lib/business/video-call-audio-guide';

const publishedSeedGuides = [
  browserPopUpsGuide,
  videoCallAudioGuide,
  externalMonitorGuide,
  routerFirmwareGuide,
  bluetoothConnectionGuide,
  iphoneStartupConnectivityGuide,
];

const existingBuiltInSlugs = new Set(builtInGuides.map((guide) => guide.href.slice(1)));
const currentGuides: SearchableGuide[] = [
  ...builtInGuides,
  ...publishedSeedGuides
    .filter((guide) => !existingBuiltInSlugs.has(guide.slug))
    .map((guide) => ({ ...guide, topic: classifyPublishedGuide(guide) })),
];
const currentGuideDestinations: Array<[GuideTopicLabel, string]> = [
  ...builtInGuides.map(({ topic, href }) => [topic, href] as [GuideTopicLabel, string]),
  ...publishedSeedGuides
    .filter((guide) => !existingBuiltInSlugs.has(guide.slug))
    .map((guide) => [classifyPublishedGuide(guide), `/${guide.slug}`] as [GuideTopicLabel, string]),
];

describe('public guide topics and search', () => {
  it('classifies and finds the published iPad startup guide through its topic and search', () => {
    const publishedGuide: SearchableGuide = {
      ...ipadStartupConnectivityGuide,
      topic: classifyPublishedGuide(ipadStartupConnectivityGuide),
    };

    expect(publishedGuide.topic).toBe('iPad');
    expect(filterGuideDirectory([publishedGuide], 'iPad', 'startup connectivity')).toEqual([
      publishedGuide,
    ]);
  });

  it('classifies every current guide under its topic and preserves its destination', () => {
    expect(currentGuideDestinations).toEqual([
      ['Wi-Fi', '/wifi-help'],
      ['Slow computers', '/slow-computer-help'],
      ['Printers', '/printer-help'],
      ['Pop-ups', '/browser-pop-ups'],
      ['Battery & charging', '/laptop-wont-charge'],
      ['Apple iPhone', '/iphone-wi-fi-wont-connect'],
      ['MacBook', '/macbook-wont-turn-on'],
      ['iPad', '/ipad-apps-freezing'],
      ['Samsung Galaxy', '/samsung-galaxy-wi-fi-wont-connect'],
      ['Google Pixel', '/pixel-bluetooth-wont-pair'],
      ['External monitors', '/external-monitor-not-detected'],
      ['Video-call audio', '/video-call-audio-troubleshooting'],
      ['Router firmware', '/router-firmware-help'],
      ['Bluetooth', '/bluetooth-connection-help'],
      ['Apple iPhone', '/iphone-startup-connectivity-troubleshooting'],
    ]);
  });

  it('keeps search-only matches across title, description, topic, audience, and legacy topic text', () => {
    expect(filterGuideDirectory(currentGuides, null, 'Wi-Fi troubleshooting').map((g) => g.title)).toEqual([
      'Wi-Fi troubleshooting',
      iphoneStartupConnectivityGuide.title,
    ]);
    expect(filterGuideDirectory(currentGuides, null, 'model-aware checks').map((g) => g.title)).toEqual([
      routerFirmwareGuide.title,
    ]);
    expect(filterGuideDirectory(currentGuides, null, 'Router firmware').map((g) => g.title)).toEqual([
      routerFirmwareGuide.title,
    ]);
    expect(filterGuideDirectory(currentGuides, null, 'small businesses').length).toBeGreaterThan(0);
    expect(filterGuideDirectory(currentGuides, null, 'Browser safety').map((g) => g.title)).toEqual([
      'Unwanted browser pop-ups',
    ]);
    expect(filterGuideDirectory(currentGuides, null, 'Printing').map((g) => g.title)).toEqual([
      'Printer troubleshooting',
    ]);
    expect(filterGuideDirectory(currentGuides, null, 'Computer performance').map((g) => g.title)).toEqual([
      'Slow-computer troubleshooting',
    ]);
    expect(
      filterGuideDirectory(
        currentGuides,
        null,
        'Bluetooth US individuals and small businesses',
      ).map((guide) => guide.title),
    ).toEqual([bluetoothConnectionGuide.title]);
    expect(
      filterGuideDirectory(currentGuides, 'Apple iPhone', 'iPhone startup connectivity').map(
        (guide) => guide.title,
      ),
    ).toEqual([iphoneStartupConnectivityGuide.title]);
  });

  it('applies the selected topic and search query together', () => {
    // The external-monitor guide is registered in builtInGuides (position 11, after
    // 'Google Pixel'), so the directory lists that built-in entry and drops the seed
    // copy on the slug match — the visible title is the built-in one, not the seed's.
    expect(filterGuideDirectory(currentGuides, 'External monitors', '').map((g) => g.title)).toEqual([
      'External monitor not detected',
    ]);
    expect(filterGuideDirectory(currentGuides, 'Video-call audio', 'US individuals').map((g) => g.title)).toEqual([
      videoCallAudioGuide.title,
    ]);
    expect(filterGuideDirectory(currentGuides, 'Printers', 'audio')).toEqual([]);
  });
});
