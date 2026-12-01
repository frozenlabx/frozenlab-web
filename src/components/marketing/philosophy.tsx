import * as React from 'react';
import { Cpu, ShieldCheck, FileCode, GitPullRequest } from 'lucide-react';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';

const PRINCIPLE_ICONS = [Cpu, ShieldCheck, FileCode, GitPullRequest] as const;

interface PhilosophyProps {
  locale?: string;
}

export function Philosophy({ locale = DEFAULT_LOCALE }: PhilosophyProps = {}) {
  const dict = getUiDictionary(locale);
  const copy = dict.home.philosophy;

  return (
    <section className="border-border/60 border-b py-16 md:py-24">
      <div className="container">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-frozen-cyan font-mono text-xs tracking-wider uppercase">
            {copy.eyebrow}
          </span>
          <h2 className="text-foreground mt-2 text-3xl font-bold tracking-tight">
            {copy.title}
          </h2>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
            {copy.description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {copy.principles.map((principle, idx) => {
            const Icon = PRINCIPLE_ICONS[idx % PRINCIPLE_ICONS.length]!;
            return (
              <div
                key={principle.title}
                className="border-border bg-card/40 hover:border-frozen-cyan/40 rounded-xl border p-6 backdrop-blur-sm transition-all md:p-8"
              >
                <div className="border-frozen-cyan/30 bg-frozen-secondary text-frozen-cyan mb-5 flex h-10 w-10 items-center justify-center rounded-lg border">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-foreground mb-2 text-lg font-semibold">
                  {principle.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {principle.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
