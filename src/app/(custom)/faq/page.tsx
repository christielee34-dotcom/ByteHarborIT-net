// @polsia:user-owned — the FAQ page. Restyle it freely: change the layout, the
// classes, the copy, swap <FaqAccordion/> for cards, add sections, etc. Keep two
// things for SEO: (1) stay a Server Component (no 'use client') so `metadata`
// renders, and (2) keep <FaqJsonLd items={faqContent.items} /> on the page so the
// FAQPage structured data ships. Edit the questions/answers + CTA in
// src/lib/faq/content.ts.
import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { faqContent } from '@/lib/faq/content';
import { FaqJsonLd } from '@/modules/faq-page/faq-jsonld';

function renderAnswer(item: (typeof faqContent.items)[number]) {
  if (!item.answerLink) {
    return item.answer;
  }

  const linkStart = item.answer.indexOf(item.answerLink.text);
  if (linkStart === -1) {
    return item.answer;
  }

  const linkEnd = linkStart + item.answerLink.text.length;
  return (
    <>
      {item.answer.slice(0, linkStart)}
      <Link href={item.answerLink.href}>{item.answerLink.text}</Link>
      {item.answer.slice(linkEnd)}
    </>
  );
}

export const metadata: Metadata = {
  title: 'DIY troubleshooting FAQ',
  description:
    'ByteHarbor’s IT Consulting and DIY troubleshooting tips for safe first checks on Wi-Fi, computers, printers, browser pop-ups, and laptop charging.',
  alternates: { canonical: '/faq' },
};

export default function FaqPage() {
  const generalItems = faqContent.items.filter((item) => item.section !== 'pricing');
  const pricingItems = faqContent.items.filter((item) => item.section === 'pricing');

  return (
    <main className="bh-faq">
      {/* SEO structured data — keep this when restyling (see FaqJsonLd). */}
      <FaqJsonLd items={faqContent.items} />

      <section className="bh-faq-layout" aria-labelledby="faq-title">
        <header className="bh-faq-intro">
          <p className="bh-faq-eyebrow">ByteHarbor · IT Consulting and DIY troubleshooting tips</p>
          <h1 id="faq-title">Start with a safe next step.</h1>
          {faqContent.intro ? <p className="bh-faq-lede">{faqContent.intro}</p> : null}
        </header>

        <div className="bh-faq-content">
          <div className="bh-faq-list">
            {generalItems.map((item) => (
              <article key={item.id} className="bh-faq-item">
                <h2 className="bh-faq-question">{item.question}</h2>
                <p className="bh-faq-answer">{renderAnswer(item)}</p>
              </article>
            ))}
          </div>

          {pricingItems.length > 0 ? (
            <section className="bh-faq-pricing" aria-labelledby="faq-pricing-title">
              <h2 id="faq-pricing-title">Pricing</h2>
              <div className="bh-faq-list">
                {pricingItems.map((item) => (
                  <article key={item.id} className="bh-faq-item">
                    <h3 className="bh-faq-question">{item.question}</h3>
                    <p className="bh-faq-answer">{renderAnswer(item)}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {faqContent.cta ? (
            <aside className="bh-faq-help" aria-label="Get expert help">
              <div>
                <h2>Still stuck?</h2>
                <p>Share what you noticed and the safe checks you have already tried.</p>
              </div>
              <Button asChild className="bh-faq-cta-button">
                <Link href={faqContent.cta.href}>{faqContent.cta.label}</Link>
              </Button>
            </aside>
          ) : null}
        </div>
      </section>
    </main>
  );
}
