import Link from 'next/link';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';

const MODULES = [
  {
    title: '01. Contribution Streak Engine',
    summary:
      'Timezone-aware streak calculator supporting current-day, yesterday-grace, leap year, and year-boundary continuity.',
    href: '/analytics',
  },
  {
    title: '02. Contribution Galaxy',
    summary:
      'Interactive calendar heatmap, orbital starfield galaxy view, and monthly summaries with day-level inspection.',
    href: '/galaxy',
  },
  {
    title: '03. Coding DNA & Commit Rhythm',
    summary:
      'Byte-level repository language breakdown paired with descriptive weekday, monthly, and hourly event distributions.',
    href: '/coding-dna',
  },
  {
    title: '04. Dynamic README SVG Engine',
    summary:
      '10 deterministic XML-escaped SVG card types with 6 themes, custom accents, and stale-while-revalidate caching.',
    href: '/readme-studio',
  },
  {
    title: '05. Gemini AI Developer Insights',
    summary:
      'Server-side progress reports and natural-language analytics Q&A grounded strictly in verified public telemetry.',
    href: '/insights',
  },
  {
    title: '06. Public API & Privacy Controls',
    summary:
      'Versioned v1 REST endpoints, SHA-256 hashed API keys, granular profile toggles, JSON export, and full account deletion.',
    href: '/docs',
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <PublicHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Platform Capabilities</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Developer intelligence built on verifiable GitHub data
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Explore every analytics module, visualization, and README integration included in CommitX.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <div
              key={m.title}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]"
            >
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">{m.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {m.summary}
                </p>
              </div>
              <Link
                href={m.href}
                className="mt-5 inline-block text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Open module →
              </Link>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
