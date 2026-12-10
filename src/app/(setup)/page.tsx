// @polsia:user-owned — ByteHarbor's public home.

import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { AuthNav } from '@/components/custom/auth-nav';
import { BlogFooterLink } from '@/components/custom/blog-footer-link';
import { GuidePurchaseOptions } from '@/components/custom/guide-purchase-options';
import { HomeGuideDiscovery } from '@/components/custom/home-guide-discovery';
import { Reveal } from '@/components/custom/motion-kit/reveal';
import { ThemeToggle } from '@/components/custom/theme-toggle';
import { siteDescription, siteName } from '@/lib/brand';

export const metadata: Metadata = {
  title: { absolute: siteName },
  description: siteDescription,
  alternates: { canonical: '/' },
};

const helpEmail = 'byteharbor@polsia.app';
const consultationLink = '/request';

const homeJsonLd = [
  {
    '@id': 'https://byteharborit.net/#organization',
    url: 'https://byteharborit.net',
    name: 'ByteHarbor',
    '@type': 'Organization',
    '@context': 'https://schema.org',
    areaServed: {
      name: 'United States',
      '@type': 'Country',
    },
    knowsAbout: [
      'IT troubleshooting',
      'Wi-Fi troubleshooting',
      'Computer support',
      'Printer troubleshooting',
      'Cybersecurity guidance',
      'Hardware troubleshooting',
      'IT consulting',
      'Small business IT support',
    ],
    description:
      'Practical IT help for individuals and small businesses across the U.S., from safe DIY troubleshooting to IT consulting.',
  },
  {
    '@id': 'https://byteharborit.net/#website',
    url: 'https://byteharborit.net',
    name: 'ByteHarbor',
    '@type': 'WebSite',
    '@context': 'https://schema.org',
    publisher: {
      '@id': 'https://byteharborit.net/#organization',
    },
    inLanguage: 'en-US',
    description:
      'Practical IT help for individuals and small businesses across the U.S., from safe DIY troubleshooting to IT consulting.',
  },
  {
    '@id': 'https://byteharborit.net/#webpage',
    url: 'https://byteharborit.net',
    name: 'ByteHarbor',
    '@type': 'WebPage',
    about: {
      '@id': 'https://byteharborit.net/#organization',
    },
    '@context': 'https://schema.org',
    audience: [
      {
        '@type': 'Audience',
        audienceType: 'Individuals',
      },
      {
        '@type': 'Audience',
        audienceType: 'Small businesses',
      },
    ],
    headline: 'When tech gets stuck, find your next step.',
    isPartOf: {
      '@id': 'https://byteharborit.net/#website',
    },
    publisher: {
      '@id': 'https://byteharborit.net/#organization',
    },
    inLanguage: 'en-US',
    mainEntity: {
      '@id': 'https://byteharborit.net/#it-support-service',
    },
    description:
      'Practical IT help for individuals and small businesses across the U.S., from safe DIY troubleshooting to IT consulting.',
  },
  {
    '@id': 'https://byteharborit.net/#it-support-service',
    name: 'IT Troubleshooting and Consulting',
    '@type': 'Service',
    '@context': 'https://schema.org',
    audience: [
      {
        '@type': 'Audience',
        audienceType: 'Individuals',
      },
      {
        '@type': 'Audience',
        audienceType: 'Small businesses',
      },
    ],
    provider: {
      '@id': 'https://byteharborit.net/#organization',
    },
    areaServed: {
      name: 'United States',
      '@type': 'Country',
    },
    description:
      'Clear troubleshooting guidance for everyday technology problems, with professional IT consulting when an issue persists or may involve security, important files, or hardware.',
    serviceType: [
      'IT troubleshooting',
      'DIY technology guidance',
      'IT consulting',
      'Small business IT support',
    ],
    hasOfferCatalog: {
      name: 'ByteHarbor IT Help',
      '@type': 'OfferCatalog',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            name: 'Wi-Fi troubleshooting',
            '@type': 'Service',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            name: 'Slow computer troubleshooting',
            '@type': 'Service',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            name: 'Printer connection troubleshooting',
            '@type': 'Service',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            name: 'IT consulting',
            '@type': 'Service',
          },
        },
      ],
    },
  },
  {
    '@id': 'https://byteharborit.net/#wifi-troubleshooting-guide',
    name: 'How to Troubleshoot Common Wi-Fi Problems Safely',
    step: [
      {
        name: 'See what is affected',
        text: 'Check whether another device can get online. If just one device is affected, turn its Wi-Fi off and back on, then reconnect.',
        '@type': 'HowToStep',
        position: 1,
      },
      {
        name: 'Look at power and cables',
        text: "Make sure the router and modem are powered on and their cables are seated. Check your internet provider's outage page if available.",
        '@type': 'HowToStep',
        position: 2,
      },
      {
        name: 'Restart only as directed',
        text: "Follow your provider's or router maker's restart instructions, then give the connection time to come back before testing again.",
        '@type': 'HowToStep',
        position: 3,
      },
    ],
    '@type': 'HowTo',
    author: {
      '@id': 'https://byteharborit.net/#organization',
    },
    '@context': 'https://schema.org',
    publisher: {
      '@id': 'https://byteharborit.net/#organization',
    },
    totalTime: 'PT10M',
    inLanguage: 'en-US',
    description:
      'Low-risk checks to try when Wi-Fi is not working, including checking affected devices, power and cables, and following approved restart instructions.',
  },
] as const;

export default function HomePage() {
  return (
    <main className="bh-site">
      <script type="application/ld+json">{JSON.stringify(homeJsonLd)}</script>
      <header className="bh-header">
        <Link className="bh-wordmark" href="#top" aria-label="ByteHarbor home">
          <span className="bh-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>ByteHarbor</span>
        </Link>
        <nav className="bh-nav" aria-label="Main navigation">
          <Link href="/wifi-help">Wi-Fi guide</Link>
          <Link href="/slow-computer-help">
            <span className="bh-nav-slow-desktop">Slow computer guide</span>
            <span className="bh-nav-slow-mobile">Slow computer</span>
          </Link>
          <Link href="/guides">All guides</Link>
          <Link href="/it-consulting">IT consulting</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/blog">Blog</Link>
          <Link className="bh-nav-cta" href={consultationLink}>
            Get support
          </Link>
          <ThemeToggle className="bh-theme-toggle" />
        </nav>
      </header>

      <div id="top" className="bh-hero-wrap">
        <section className="bh-hero" aria-labelledby="hero-title">
          <div className="bh-hero-copy">
            <p className="bh-eyebrow">
              <span className="bh-eyebrow-rule" /> Practical IT help, from quick fixes to expert
              support
            </p>
            <h1 id="hero-title">When tech gets stuck, find your next step.</h1>
            <p className="bh-hero-description">
              Clear troubleshooting for the everyday stuff, with an IT consultant to turn to when a
              problem persists or needs careful attention.
            </p>
            <Reveal trigger="load" variant="fade-up" distance={12} duration={0.55}>
              <form
                className="bh-home-guide-search"
                action="/guides#troubleshooting-guides"
                method="get"
              >
                <label htmlFor="home-guide-search">Search troubleshooting guides</label>
                <div className="bh-home-guide-search-control">
                  <Search aria-hidden="true" className="bh-home-guide-search-icon" />
                  <input
                    id="home-guide-search"
                    name="q"
                    type="search"
                    placeholder="Search by issue"
                    autoComplete="off"
                    aria-describedby="home-guide-search-hint"
                    required
                  />
                  <button type="submit">Search guides</button>
                </div>
                <p id="home-guide-search-hint">Search all available DIY troubleshooting guides.</p>
              </form>
            </Reveal>
            <HomeGuideDiscovery />
            <div className="bh-hero-actions">
              <Link className="bh-button bh-button-primary" href={consultationLink}>
                Start a guided IT request
              </Link>
              <Link className="bh-text-link" href="/wifi-help">
                Explore the Wi-Fi guide
              </Link>
              <Link className="bh-text-link" href="/slow-computer-help">
                Get help with a slow computer
              </Link>
              <Link className="bh-text-link" href="/printer-help">
                Troubleshoot a printer connection
              </Link>
            </div>
            <p className="bh-market-note">For individuals and small businesses across the U.S.</p>
          </div>

          <figure className="bh-hero-figure">
            <div className="bh-photo-frame">
              <Image
                className="bh-hero-photo"
                src="https://cdn.polsia.com/generated-media/company_945023/d9dffaa3-8a93-4e27-b1e4-774c6975b414.png"
                alt="A home workspace with a Wi-Fi router, laptop and neatly coiled network cable"
                fill
                sizes="(max-width: 700px) calc(100vw - 50px), (max-width: 1200px) 45vw, 555px"
                priority
              />
              <div className="bh-photo-note">
                <span className="bh-note-dot" aria-hidden="true" />
                <span>
                  <strong>Start with what’s safe.</strong>
                  <br />
                  Get help when it isn’t.
                </span>
              </div>
            </div>
            <figcaption>Simple checks for everyday technology problems.</figcaption>
          </figure>
        </section>
        <div className="bh-trust-line">
          <span>Understand the issue</span>
          <span className="bh-trust-separator" aria-hidden="true">
            /
          </span>
          <span>Try a safe fix</span>
          <span className="bh-trust-separator" aria-hidden="true">
            /
          </span>
          <span>Know when to pause</span>
        </div>
      </div>

      <section className="bh-guide-section" id="wifi-guide" aria-labelledby="guide-title">
        <div className="bh-section-intro">
          <p className="bh-eyebrow">
            <span className="bh-eyebrow-rule" /> A practical first guide
          </p>
          <h2 id="guide-title">Wi-Fi giving you trouble?</h2>
          <p>
            Try these low-risk checks one at a time. If this is a small-business network managed by
            someone else, ask them before changing its settings.
          </p>
        </div>
        <div className="bh-guide-body">
          <ol className="bh-steps">
            <li>
              <span className="bh-step-number">01</span>
              <div>
                <h3>See what’s affected</h3>
                <p>
                  Check whether another device can get online. If just one device is affected, turn
                  its Wi-Fi off and back on, then reconnect.
                </p>
              </div>
            </li>
            <li>
              <span className="bh-step-number">02</span>
              <div>
                <h3>Look at power and cables</h3>
                <p>
                  Make sure the router and modem are powered on and their cables are seated. Check
                  your internet provider’s outage page if available.
                </p>
              </div>
            </li>
            <li>
              <span className="bh-step-number">03</span>
              <div>
                <h3>Restart only as directed</h3>
                <p>
                  Follow your provider’s or router maker’s restart instructions, then give the
                  connection time to come back before testing again.
                </p>
              </div>
            </li>
          </ol>
          <aside className="bh-guide-aside">
            <p className="bh-aside-label">A good place to stop</p>
            <h3>Skip changes you can’t easily undo.</h3>
            <p>
              A factory reset or advanced setting change can create a bigger problem. If the
              connection still fails, or you’re unsure what a prompt means, pause and ask for help.
            </p>
            <Link href={consultationLink} className="bh-aside-link">
              Ask for help with this issue
            </Link>
            <GuidePurchaseOptions slug="wifi-help" detailHref="/wifi-help" compact />
          </aside>
        </div>
      </section>

      <section className="bh-escalation" id="when-to-call" aria-labelledby="escalation-title">
        <div className="bh-escalation-heading">
          <p className="bh-eyebrow bh-eyebrow-light">
            <span className="bh-eyebrow-rule" /> DIY has a limit
          </p>
          <h2 id="escalation-title">Some problems need a careful pair of hands.</h2>
          <p>
            Pause routine troubleshooting when security, important files or hardware may be at risk.
          </p>
        </div>
        <div className="bh-escalation-list">
          <article className="bh-escalation-item">
            <span className="bh-escalation-index">01</span>
            <div>
              <h3>Possible malware</h3>
              <p>
                Unexpected security alerts or suspicious activity are a reason to stop and get
                professional guidance.
              </p>
            </div>
          </article>
          <article className="bh-escalation-item">
            <span className="bh-escalation-index">02</span>
            <div>
              <h3>Missing or damaged files</h3>
              <p>
                Avoid cleanup or recovery steps that could overwrite data. Talk with an IT
                consultant about what to do next.
              </p>
            </div>
          </article>
          <article className="bh-escalation-item">
            <span className="bh-escalation-index">03</span>
            <div>
              <h3>Hardware trouble</h3>
              <p>
                Damage, overheating or unusual device behavior calls for a professional assessment
                before more troubleshooting.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="bh-consulting" id="consulting" aria-labelledby="consulting-title">
        <div className="bh-consulting-copy">
          <p className="bh-eyebrow">
            <span className="bh-eyebrow-rule" /> IT consulting
          </p>
          <h2 id="consulting-title">Still stuck? Let’s work through it.</h2>
          <p>
            Tell us what’s happening, what device is involved, and what you’ve already tried.
            ByteHarbor can help you figure out a sensible next step.
          </p>
        </div>
        <div className="bh-contact-block">
          <Link className="bh-button bh-button-primary" href={consultationLink}>
            Start a guided IT request
          </Link>
          <a className="bh-email-link" href={`mailto:${helpEmail}`}>
            {helpEmail}
          </a>
          <p>Please don’t include passwords, sign-in codes or sensitive files in your email.</p>
        </div>
      </section>

      <footer className="bh-footer">
        <Link className="bh-wordmark bh-wordmark-footer" href="#top">
          <span className="bh-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>ByteHarbor</span>
        </Link>
        <BlogFooterLink />
        <p>Practical IT help, from quick fixes to expert support.</p>
        <a href={`mailto:${helpEmail}`}>{helpEmail}</a>
        <AuthNav compact />
        <span className="bh-copyright">
          Serving individuals and small businesses across the U.S.
        </span>
      </footer>
    </main>
  );
}
