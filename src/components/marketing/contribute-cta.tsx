import * as React from 'react';
import Link from 'next/link';
import { GitPullRequest, ArrowRight, BookOpen, Heart } from 'lucide-react';
import { DocsLink } from '@/components/docs/docs-link';
import { GithubIcon } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { siteConfig } from '@/config/site';

interface ContributeCTAProps {
  locale?: string;
}

export function ContributeCTA({ locale = DEFAULT_LOCALE }: ContributeCTAProps = {}) {
  const dict = getUiDictionary(locale);
  const copy = dict.home.contributeCta;

  return (
    <section className="py-16 md:py-24">
      <div className="container">
        <div className="border-frozen-cyan/30 from-frozen-secondary/60 to-frozen-bg/90 relative overflow-hidden rounded-2xl border bg-gradient-to-b p-8 backdrop-blur-xl md:p-12">
          {/* Subtle Glow */}
          <div
            className="bg-frozen-cyan/10 pointer-events-none absolute -right-20 -bottom-20 h-80 w-80 rounded-full blur-[90px]"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-2xl">
            <div className="border-frozen-cyan/30 bg-frozen-cyan/10 text-frozen-cyan mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs">
              <GitPullRequest className="h-3.5 w-3.5" />
              <span>{copy.eyebrow}</span>
            </div>

            <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              {copy.title}
            </h2>

            <p className="text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base">
              {copy.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="default" className="gap-2 font-semibold">
                <Link
                  href="https://github.com/frozenlabx/frozenlab-web/blob/main/CONTRIBUTING.md"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{copy.guideCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>

              <Button asChild variant="outline" size="default" className="gap-2">
                <DocsLink href="/docs" locale={locale}>
                  <BookOpen className="text-frozen-cyan h-4 w-4" />
                  <span>{copy.portalCta}</span>
                </DocsLink>
              </Button>

              <Button
                asChild
                variant="outline"
                size="default"
                className="text-foreground gap-2 border-pink-500/30 font-semibold hover:border-pink-500/60 hover:bg-pink-500/10 hover:text-pink-400"
              >
                <Link href={siteConfig.links.sponsor} target="_blank" rel="noreferrer">
                  <Heart className="h-4 w-4 fill-pink-500 text-pink-500" />
                  <span>{copy.sponsorCta}</span>
                </Link>
              </Button>

              <Button asChild variant="ghost" size="default" className="gap-2">
                <Link href={siteConfig.links.github} target="_blank" rel="noreferrer">
                  <GithubIcon className="h-4 w-4" />
                  <span>{copy.githubCta}</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
