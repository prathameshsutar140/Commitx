import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Code2, Flame, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <PublicHeader />

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-6 pb-16 pt-12 lg:pt-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
                  CommitX Developer Intelligence · Open Source
                </p>
                <h1
                  className="mt-4 font-bold tracking-tight text-slate-900 dark:text-white"
                  style={{
                    fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                    lineHeight: 1.08,
                    textWrap: 'balance',
                  }}
                >
                  Your Code. Your Journey. Your Impact.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Turn verifiable GitHub activity into accurate contribution streaks, Coding DNA
                  language breakdowns, repository health telemetry, Gemini AI progress summaries, and
                  dynamic SVG cards built for any GitHub README.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
                  >
                    <span>Explore Analytics Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/readme-studio"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0D1322] dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <span>Open README Studio</span>
                  </Link>
                </div>
              </div>

              <div className="mt-10 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                Least-privilege GitHub OAuth · Encrypted token storage in Cloud Firestore · Server-side Gemini analytics
              </div>
            </div>

            <div className="relative min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-[#0B111E] dark:border-slate-800 lg:col-span-6">
              <Image
                src="/images/hero_analytics_backdrop_1796351296666.jpg"
                alt="CommitX developer telemetry workstation"
                fill
                priority
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/90 via-[#070B14]/35 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <p className="text-xs font-medium text-blue-300">
                  Sample Workspace · @alex-rivera-dev
                </p>
                <p className="mt-1 text-lg font-semibold text-white">
                  1,490+ Annual Contributions · 19-Day Active Streak · 10 Live SVG Endpoints
                </p>
              </div>
            </div>
          </div>

          {/* 4-Column Telemetry Proof Strip */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-y border-slate-200 py-6 dark:border-slate-800/80 lg:grid-cols-4">
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                10 Cards
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Dynamic XML-escaped README SVGs
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                18 Collections
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Normalized Cloud Firestore architecture
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                12 Badges
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Verifiable activity achievement engine
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                REST v1
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Rate-limited public developer endpoints
              </p>
            </div>
          </div>
        </section>

        {/* Core Capabilities Bento */}
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Built for accuracy, transparency, and verifiable GitHub telemetry
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Every calculation distinguishes commits, pull requests, issues, and reviews. Derived
              metrics are labeled clearly and never fabricated.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-7">
              <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400">
                <Flame className="h-5 w-5" />
                <span className="text-xs font-semibold tracking-wide">
                  01. Streak &amp; Contribution Galaxy Engine
                </span>
              </div>
              <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">
                Timezone-consistent streaks and interactive heatmaps
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Calculates current streaks, longest historical runs, weekly/monthly consistency,
                and contribution-free days without UTC boundary bugs. Switch seamlessly between
                the classic heatmap, orbital galaxy starfield, and monthly totals.
              </p>
              <div className="mt-6">
                <Link
                  href="/galaxy"
                  className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Inspect Contribution Galaxy →
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-5">
              <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400">
                <Code2 className="h-5 w-5" />
                <span className="text-xs font-semibold tracking-wide">
                  02. Coding DNA &amp; Rhythm
                </span>
              </div>
              <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">
                Repository-based language distribution
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Byte-weighted breakdown across your public repositories alongside descriptive
                weekday, monthly, and hourly activity patterns—never framed as a measure of skill.
              </p>
              <div className="mt-6">
                <Link
                  href="/coding-dna"
                  className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  View Coding DNA →
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-5">
              <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400">
                <Sparkles className="h-5 w-5" />
                <span className="text-xs font-semibold tracking-wide">
                  03. Gemini AI Insights
                </span>
              </div>
              <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">
                Grounded developer progress reports
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Server-side Gemini analysis reads only sanitized aggregate telemetry—never OAuth
                tokens or private repositories unless explicitly opted in.
              </p>
              <div className="mt-6">
                <Link
                  href="/insights"
                  className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Open AI Insights →
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-7">
              <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400">
                <ShieldCheck className="h-5 w-5" />
                <span className="text-xs font-semibold tracking-wide">
                  04. Privacy-First Cloud Firestore &amp; Public API
                </span>
              </div>
              <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">
                Granular visibility controls and encrypted OAuth storage
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                GitHub tokens are encrypted with AES-256-GCM before persisting in Cloud Firestore.
                Public profiles and versioned <code className="font-mono">/api/v1</code> endpoints
                strictly enforce your visibility flags and never expose private repository details.
              </p>
              <div className="mt-6">
                <Link
                  href="/settings/profile"
                  className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Configure Privacy Controls →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Live README SVG Card Showcase */}
        <section className="border-t border-slate-200 bg-white py-16 dark:border-slate-800/80 dark:bg-[#0B111E]">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400">
                  <Terminal className="h-4 w-4" />
                  <span>Live SVG Card Endpoints</span>
                </div>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Embed real-time SVG cards directly in your GitHub README
                </h2>
              </div>
              <Link
                href="/readme-studio"
                className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400 whitespace-nowrap"
              >
                Customize in README Studio →
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#070B14]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/api/streak/alex-rivera-dev?theme=obsidian"
                  alt="CommitX Streak Card Preview"
                  className="h-auto w-full rounded-lg"
                />
                <p className="mt-2.5 px-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                  /api/streak/alex-rivera-dev
                </p>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#070B14]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/api/coding-dna/alex-rivera-dev?theme=aurora"
                  alt="CommitX Coding DNA Card Preview"
                  className="h-auto w-full rounded-lg"
                />
                <p className="mt-2.5 px-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                  /api/coding-dna/alex-rivera-dev
                </p>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#070B14]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/api/galaxy/alex-rivera-dev?theme=cobalt"
                  alt="CommitX Galaxy Card Preview"
                  className="h-auto w-full rounded-lg"
                />
                <p className="mt-2.5 px-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                  /api/galaxy/alex-rivera-dev
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
