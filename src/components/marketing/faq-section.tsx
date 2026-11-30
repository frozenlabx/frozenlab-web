import * as React from 'react';
import { HelpCircle } from 'lucide-react';
import { JsonLd } from '@/components/seo/json-ld';
import { buildFaqSchema, type FaqItem } from '@/lib/seo';

const HOME_FAQS: FaqItem[] = [
  {
    question: 'Are all FrozenLab developer tools free to use?',
    answer:
      'Yes. Every FrozenLab project—including VetroLog, Flutter-Kick, UI Guard, and Image Quality Guard—is 100% free and open source under permissive licenses (primarily MIT), with zero paywalls, feature gating, or cloud telemetry.',
  },
  {
    question: 'How does VetroLog inspect mobile SQLite databases without an SDK?',
    answer:
      'VetroLog communicates directly over Android Debug Bridge (ADB) using Android run-as for debuggable applications. It mirrors SQLite databases and real-time Write-Ahead Log (-wal and -shm) changes to your desktop without requiring any third-party dependency in your Flutter, Android, or React Native code.',
  },
  {
    question: 'How can I install Flutter and the Android SDK without Android Studio?',
    answer:
      'Flutter-Kick provisions OpenJDK, Android command-line tools, build-tools, NDK, CMake, Gradle, and the Flutter SDK via a single Bash or PowerShell command, saving more than 4 GB of disk space compared to full Android Studio installations.',
  },
  {
    question: 'Do FrozenLab tools collect analytics or require cloud accounts?',
    answer:
      'No. All FrozenLab utilities execute strictly locally on your machine or CI runner with zero cloud telemetry, zero tracking backchannels, and no account registration required.',
  },
];

export function FaqSection() {
  return (
    <section
      className="border-border/60 border-b py-16 md:py-24"
      aria-labelledby="faq-heading"
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          ...buildFaqSchema(HOME_FAQS),
        }}
      />
      <div className="container">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="text-frozen-cyan mb-2 inline-flex items-center gap-2 font-mono text-xs tracking-wider uppercase">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Quick Answers</span>
          </div>
          <h2
            id="faq-heading"
            className="text-foreground text-3xl font-bold tracking-tight"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
            Direct answers about FrozenLab licensing, offline privacy, and how our tools
            work in local and CI workflows.
          </p>
        </div>

        <dl className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          {HOME_FAQS.map((faq) => (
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
