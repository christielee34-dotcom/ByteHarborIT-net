// @polsia:user-owned
import type { PublishedGuideSummaryItem } from '@/lib/contracts/published-guide';

export const GUIDE_TOPICS = [
  'Wi-Fi',
  'Printers',
  'Pop-ups',
  'Video-call audio',
  'External monitors',
  'Battery & charging',
  'Slow computers',
  'Router firmware',
  'Bluetooth',
  'Apple iPhone',
  'MacBook',
  'iPad',
  'Samsung Galaxy',
  'Google Pixel',
] as const;

export type GuideTopic = (typeof GUIDE_TOPICS)[number];
export const OTHER_GUIDE_TOPIC = 'Other topics' as const;
export type GuideTopicLabel = GuideTopic | typeof OTHER_GUIDE_TOPIC;

export type BuiltInGuide = {
  href: string;
  number: string;
  topic: GuideTopic;
  title: string;
  description: string;
  searchTerms?: readonly string[];
};

export type SearchableGuide = {
  title: string;
  description: string;
  topic: GuideTopicLabel;
  audience?: string;
  searchTerms?: readonly string[];
};

export const builtInGuides: BuiltInGuide[] = [
  {
    href: '/wifi-help',
    number: '01',
    topic: 'Wi-Fi',
    title: 'Wi-Fi troubleshooting',
    description:
      'Work through safe checks for a connection problem affecting one device, a whole home, or a small office.',
  },
  {
    href: '/slow-computer-help',
    number: '02',
    topic: 'Slow computers',
    title: 'Slow-computer troubleshooting',
    description:
      'Check whether one app or the whole computer is affected, then try a few careful, reversible steps.',
    searchTerms: ['Computer performance'],
  },
  {
    href: '/printer-help',
    number: '03',
    topic: 'Printers',
    title: 'Printer troubleshooting',
    description:
      'Narrow down common printer connection problems with low-risk checks for home and small-business setups.',
    searchTerms: ['Printing'],
  },
  {
    href: '/browser-pop-ups',
    number: '04',
    topic: 'Pop-ups',
    title: 'Unwanted browser pop-ups',
    description:
      'Tell pop-ups and notifications apart, block unwanted permissions, and spot alerts that need a safer response.',
    searchTerms: ['Browser safety'],
  },
  {
    href: '/laptop-wont-charge',
    number: '05',
    topic: 'Battery & charging',
    title: "Laptop won't charge",
    description:
      'Model-specific, manufacturer-sourced charging checks with clear safety stops and service guidance.',
    searchTerms: ['battery', 'power', 'charging'],
  },
  {
    href: '/iphone-wi-fi-wont-connect',
    number: '06',
    topic: 'Apple iPhone',
    title: "iPhone won't connect to Wi-Fi",
    description: 'Separate an iPhone setting issue from a home-network or provider problem.',
    searchTerms: [
      'Apple iPhone',
      'iPhone Wi-Fi',
      'iPhone WiFi connection trouble',
      "iPhone won't connect to Wi-Fi",
      'iPhone Wi-Fi connection trouble',
      'wireless',
    ],
  },
  {
    href: '/macbook-wont-turn-on',
    number: '07',
    topic: 'MacBook',
    title: "MacBook won't turn on",
    description: 'Check power, accessories, and startup signs without opening the computer.',
    searchTerms: [
      'Apple MacBook',
      'MacBook power',
      'MacBook startup',
      'MacBook wont turn on',
      'MacBook not turning on',
      'MacBook will not turn on',
      'won’t start',
    ],
  },
  {
    href: '/ipad-apps-freezing',
    number: '08',
    topic: 'iPad',
    title: 'iPad apps keep freezing',
    description: 'Check whether one app or the iPad is affected before removing any app data.',
    searchTerms: [
      'Apple iPad',
      'apps freezing',
      'iPad apps freezing',
      'iPad app not responding',
      'app not responding',
      'iPad frozen',
    ],
  },
  {
    href: '/samsung-galaxy-wi-fi-wont-connect',
    number: '09',
    topic: 'Samsung Galaxy',
    title: "Samsung Galaxy won't connect to Wi-Fi",
    description: 'Check Galaxy Wi-Fi settings, the shared network, and built-in diagnostics.',
    searchTerms: [
      'Samsung',
      'Galaxy Wi-Fi',
      'Samsung WiFi connection trouble',
      'Samsung Wi-Fi connection trouble',
      'Android Wi-Fi',
      'wireless connection',
    ],
  },
  {
    href: '/pixel-bluetooth-wont-pair',
    number: '10',
    topic: 'Google Pixel',
    title: "Pixel Bluetooth won't pair",
    description: 'Check pairing mode and connection state on both the Pixel and the accessory.',
    searchTerms: [
      'Google Pixel',
      'Pixel Bluetooth',
      'Pixel Bluetooth pairing trouble',
      'Pixel Bluetooth pairing issue',
      'Android Bluetooth',
      'pairing',
    ],
  },
  {
    href: '/external-monitor-not-detected',
    number: '11',
    topic: 'External monitors',
    title: 'External monitor not detected',
    description:
      'Check power, cables, ports, and built-in display settings when a computer does not see an external monitor.',
    searchTerms: ['External monitor', 'monitor not detected', 'second screen', 'HDMI', 'DisplayPort'],
  },
];

type PublishedGuideForTopic = Pick<
  PublishedGuideSummaryItem,
  'slug' | 'title' | 'description' | 'audience'
>;

export function classifyPublishedGuide(guide: PublishedGuideForTopic): GuideTopicLabel {
  const text = `${guide.slug} ${guide.title} ${guide.description}`.toLowerCase();

  if (/iphone/.test(text)) return 'Apple iPhone';
  if (/macbook|mac book/.test(text)) return 'MacBook';
  if (/ipad/.test(text)) return 'iPad';
  if (/samsung|galaxy/.test(text)) return 'Samsung Galaxy';
  if (/google pixel|pixel/.test(text)) return 'Google Pixel';
  if (/router.*firmware|firmware.*router/.test(text)) return 'Router firmware';
  if (/bluetooth/.test(text)) return 'Bluetooth';
  if (/video[ -]?call.*audio|audio.*video[ -]?call/.test(text)) return 'Video-call audio';
  if (/external monitor|monitor not detected/.test(text)) return 'External monitors';
  if (/battery|laptop.*charg|charg.*laptop/.test(text)) return 'Battery & charging';
  if (/pop[ -]?ups?|browser alert|notifications?/.test(text)) return 'Pop-ups';
  if (/printers?|printing/.test(text)) return 'Printers';
  if (/slow computers?|computer performance/.test(text)) return 'Slow computers';
  if (/wi[ -]?fi|wireless connection/.test(text)) return 'Wi-Fi';

  return OTHER_GUIDE_TOPIC;
}

export function filterGuideDirectory<T extends SearchableGuide>(
  guides: readonly T[],
  topic: GuideTopicLabel | null,
  query: string,
): T[] {
  const normalizedQuery = query.trim().toLowerCase();

  return guides.filter((guide) => {
    if (topic !== null && guide.topic !== topic) return false;
    if (normalizedQuery.length === 0) return true;

    const searchableText = [
      guide.title,
      guide.description,
      guide.topic,
      guide.audience ?? '',
      ...(guide.searchTerms ?? []),
    ];

    const queryTerms = normalizedQuery.split(/\s+/).filter(Boolean);
    return queryTerms.every((term) =>
      searchableText.some((text) => text.toLowerCase().includes(term)),
    );
  });
}
