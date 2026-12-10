// @polsia:user-owned — FAQ display. Restyle this freely, or swap the accordion
// for a card grid / whatever the brief calls for. It receives the SAME items the
// page emits as FAQPage JSON-LD, so changing the LOOK here never affects the
// structured data.
'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { FaqItem } from '@/lib/faq/content';

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <Accordion type="single" collapsible className="bh-faq-accordion">
      {items.map((item) => (
        <AccordionItem key={item.id} value={item.id} className="bh-faq-item">
          <AccordionTrigger className="bh-faq-question">{item.question}</AccordionTrigger>
          <AccordionContent className="bh-faq-answer">{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
