import Link from 'next/link';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';

const TIERS = [
  {
    audience: 'For open-source developers',
    name: 'Community',
    price: '$0 / month',
    description: 'Full public GitHub analytics, 10 README SVG card types, and public profile pages.',
    limits: [
      'Up to 100 synced public repositories',
      '30 requests/minute on /api/v1 public endpoints',
      'All 10 dynamic README SVG cards & 6 themes',
      '12 verifiable activity achievements',
    ],
    ctaLabel: 'Start with Community',
    href: '/dashboard',
  },
  {
    audience: 'For active maintainers',
    name: 'Developer Pro (Planned)',
    price: 'Self-hosted / API Key Ready',
    description: 'Elevated API key rate limits, scheduled background sync, and opt-in private analytics.',
    limits: [
      '300 requests/minute with SHA-256 CommitX API keys',
      'Scheduled daily Vercel Cron repository refresh',
      'Optional opt-in private repository analytics',
      'Gemini AI monthly progress reports',
    ],
    ctaLabel: 'Configure API Keys',
    href: '/settings/api',
  },
  {
    audience: 'For engineering teams',
    name: 'Self-Hosted OSS',
    price: 'MIT License',
    description: 'Deploy CommitX on your own Vercel project and Cloud Firestore database.',
    limits: [
      'Full source code & Firebase Admin SDK control',
      'Custom GitHub OAuth app & encryption keys',
      'Zero external data sharing outside your project',
      'Configurable retention & audit logging',
    ],
    ctaLabel: 'Read Deployment Guide',
    href: '/docs',
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <PublicHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Plans &amp; Deployment Tiers</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Open-source developer analytics with transparent limits
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            CommitX is free and open-source under the MIT license. Billing is not enabled; all listed capabilities reflect current platform architecture.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{tier.audience}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{tier.name}</h2>
                <p className="mt-2 font-mono text-lg font-semibold text-blue-600 dark:text-blue-400">
                  {tier.price}
                </p>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{tier.description}</p>
                <ul className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {tier.limits.map((l) => (
                    <li key={l}>• {l}</li>
                  ))}
                </ul>
              </div>
              <Link
                href={tier.href}
                className="mt-6 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-blue-500"
              >
                {tier.ctaLabel}
              </Link>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
