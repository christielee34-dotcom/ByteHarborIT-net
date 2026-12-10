// @polsia:user-owned
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import FaqPage from '@/app/(custom)/faq/page';
import { faqContent } from '@/lib/faq/content';

describe('FAQ consultation pricing', () => {
  it('renders a titled Pricing section and the same answer in FAQ structured data', () => {
    const html = renderToStaticMarkup(createElement(FaqPage));
    const pricing = faqContent.items.find((item) => item.section === 'pricing');
    if (!pricing) throw new Error('Pricing answer is missing from the FAQ content.');
    const script = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    if (!script) throw new Error('FAQ structured data is missing.');
    const structuredData = JSON.parse(script) as {
      mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>;
    };
    const structuredPricing = structuredData.mainEntity.find(
      (item) => item.name === pricing.question,
    );

    expect(html).toContain('<h2 id="faq-pricing-title">Pricing</h2>');
    expect(html).toContain(pricing.question);
    expect(html).toContain(pricing.answer);
    expect(structuredPricing?.acceptedAnswer.text).toBe(pricing.answer);
    expect(pricing.answer).toContain('20$');
    expect(pricing.answer).toContain('not charged upfront');
    expect(pricing.answer).toContain('due only at the end of service');
    expect(pricing.answer).not.toMatch(/24\s*[-–]\s*48|within\s+\d+|in\s+\d+\s+(hours|days)/i);
  });
});
