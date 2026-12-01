import * as React from 'react';
import { HelpCircle } from 'lucide-react';
import { JsonLd } from '@/components/seo/json-ld';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { buildFaqSchema } from '@/lib/seo';

interface FaqSectionProps {
  locale?: string;
}

export function FaqSection({ locale = DEFAULT_LOCALE }: FaqSectionProps = {}) {
  const dict = getUiDictionary(locale);
  const copy = dict.home.faq;

  return (
    <section
      className="border-border/60 border-b py-16 md:py-24"
      aria-labelledby="faq-heading"
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          ...buildFaqSchema(copy.items),
        }}
      />
      <div className="container">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="text-frozen-cyan mb-2 inline-flex items-center gap-2 font-mono text-xs tracking-wider uppercase">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{copy.eyebrow}</span>
          </div>
          <h2
            id="faq-heading"
            className="text-foreground text-3xl font-bold tracking-tight"
          >
            {copy.title}
          </h2>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
            {copy.description}
          </p>
        </div>

        <dl className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          {copy.items.map((faq) => (
            <div
              key={faq.question}
              className="border-border bg-card/40 hover:border-frozen-cyan/40 rounded-xl border p-6 backdrop-blur-sm transition-colors"
            >
              <dt className="text-foreground mb-2 text-base font-semibold">
                {faq.question}
              </dt>
              <dd className="text-muted-foreground text-sm leading-relaxed">
                {faq.answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
