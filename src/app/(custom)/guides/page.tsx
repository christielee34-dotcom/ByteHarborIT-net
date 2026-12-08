// @polsia:user-owned
import type { Metadata } from 'next';
import Link from 'next/link';
import { GuideDirectory } from '@/components/custom/guide-directory';
import { Button } from '@/components/ui/button';
import { builtInGuides } from '@/lib/business/guide-directory';

export const metadata: Metadata = {
  title: 'Troubleshooting Guides for Home and Small Business',
  description:
    'ByteHarbor offers IT consulting and DIY troubleshooting tips for individuals and small businesses across the U.S. Browse separate iPhone, MacBook, iPad, Samsung Galaxy, Pixel, Wi-Fi, and computer guides.',
  alternates: { canonical: '/guides' },
};

export default async function GuidesPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string | string[] }>;
}) {
  const rawQuery = searchParams ? (await searchParams).q : undefined;
  const initialQuery = Array.isArray(rawQuery) ? (rawQuery[0] ?? '') : (rawQuery ?? '');

  return (
    <main className="bh-wifi-guide">
      <header className="bh-wifi-hero bh-guides-hero">
        <p className="bh-wifi-eyebrow">ByteHarbor · IT Consulting and DIY troubleshooting tips</p>
        <h1>Find a safe next step for everyday tech.</h1>
        <p className="bh-wifi-lede">
          ByteHarbor offers practical IT consulting and safe, DIY troubleshooting for individuals
          and small businesses across the U.S. Choose a guide for the device and issue you are
          seeing.
        </p>
        <div className="bh-wifi-hero-actions">
          <Button asChild size="lg" className="bh-wifi-primary-cta">
            <Link href="/it-consulting">Explore IT consulting</Link>
          </Button>
          <a className="bh-wifi-text-link" href="#troubleshooting-guides">
            Browse troubleshooting guides
          </a>
        </div>
        <p className="bh-wifi-note">Start with the guide that best matches what is affected.</p>
      </header>

      <nav className="bh-wifi-index" aria-label="Guides index">
        <a href="#troubleshooting-guides">Troubleshooting guides</a>
        <a href="#it-consulting">IT consulting</a>
      </nav>

      <section
        className="bh-wifi-section bh-guide-directory"
        id="troubleshooting-guides"
        aria-labelledby="troubleshooting-guides-title"
      >
        <div className="bh-wifi-section-heading">
          <p className="bh-wifi-kicker">Browse by issue</p>
          <h2 id="troubleshooting-guides-title">What are you trying to fix?</h2>
          <p>
            Each guide starts with straightforward checks and explains when it is sensible to pause
            and ask for help.
          </p>
        </div>
        <GuideDirectory key={initialQuery} guides={builtInGuides} initialQuery={initialQuery} />
      </section>

      <section className="bh-wifi-stop bh-guides-consulting" id="it-consulting">
        <div className="bh-wifi-stop-heading">
          <p className="bh-wifi-kicker">When you want a second opinion</p>
          <h2>IT consulting for your next step.</h2>
          <p>
            If a safe check has not helped or you would like guidance before changing something,
            learn about ByteHarbor’s IT consulting for individuals and small businesses.
          </p>
        </div>
        <Button asChild size="lg" className="bh-wifi-primary-cta">
          <Link href="/it-consulting">See IT consulting</Link>
        </Button>
      </section>
    </main>
  );
}
