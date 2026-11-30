import * as React from 'react';

interface JsonLdProps {
  /** Schema.org JSON-LD object or graph payload */
  data: Record<string, unknown>;
}

/**
 * Safely embeds Schema.org structured JSON-LD metadata for search engines
 * and AI answer engines (AEO/GEO). Escapes `<` characters to prevent script injection.
 */
export function JsonLd({ data }: JsonLdProps) {
  const serialized = JSON.stringify(data).replace(/</g, '\\u003c');

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialized }} />
  );
}
