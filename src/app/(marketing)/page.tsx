import * as React from 'react';
import type { Metadata } from 'next';
import { Hero } from '@/components/marketing/hero';
import { FeaturedProjects } from '@/components/marketing/featured-projects';
import { Philosophy } from '@/components/marketing/philosophy';
import { FaqSection } from '@/components/marketing/faq-section';
import { ContributeCTA } from '@/components/marketing/contribute-cta';
import { JsonLd } from '@/components/seo/json-ld';
import { getAllProjects } from '@/config/projects';
import { siteConfig } from '@/config/site';
import { buildSoftwareApplicationSchema } from '@/lib/seo';

export const metadata: Metadata = {
  title: {
    absolute: 'FrozenLab — 100% Free Developer Tools & Observability Libraries',
  },
  description:
    'FrozenLab develops 100% free and open-source developer tools, observability utilities, and software libraries designed for modern engineering workflows.',
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    title: 'FrozenLab — 100% Free Developer Tools & Observability Libraries',
    description:
      'FrozenLab develops 100% free and open-source developer tools, observability utilities, and software libraries designed for modern engineering workflows.',
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: 'FrozenLab — Engineering tools for people who build.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FrozenLab — 100% Free Developer Tools & Observability Libraries',
    description:
      'FrozenLab develops 100% free and open-source developer tools, observability utilities, and software libraries designed for modern engineering workflows.',
    images: [siteConfig.ogImage],
  },
};

export default function HomePage() {
  const projects = getAllProjects();

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': projects.map(buildSoftwareApplicationSchema),
        }}
      />
      <div className="flex flex-col">
        <Hero />
        <FeaturedProjects />
        <Philosophy />
        <FaqSection />
        <ContributeCTA />
      </div>
    </>
  );
}
