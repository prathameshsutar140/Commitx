import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';

export default function DocsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <PublicHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-10 px-6 py-14">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Developer Documentation</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            CommitX Architecture, SVG Cards &amp; Public API Reference
          </h1>
        </div>

        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            1. Dynamic SVG Card Endpoints
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            All SVG endpoints return <code className="font-mono">image/svg+xml; charset=utf-8</code> with XML-escaped output and stale-while-revalidate caching. Supported query parameters: <code className="font-mono">theme</code>, <code className="font-mono">accent</code>, <code className="font-mono">year</code>, <code className="font-mono">compact</code>, <code className="font-mono">hide_border</code>, <code className="font-mono">show_icons</code>.
          </p>
          <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
{`GET /api/card/{username}?type=stats&theme=obsidian
GET /api/streak/{username}?theme=cobalt
GET /api/contributions/{username}
GET /api/coding-dna/{username}
GET /api/repositories/{username}
GET /api/achievements/{username}
GET /api/galaxy/{username}
GET /api/growth/{username}
GET /api/v1/cards/{username}/{cardType}`}
          </pre>
        </section>

        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            2. Public REST API (v1)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Read-only JSON endpoints enforce user privacy settings and never return private repositories. Pass <code className="font-mono">x-api-key: cx_live_...</code> for 300 req/min rate limits.
          </p>
          <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
{`GET /api/v1/users/{username}/stats
GET /api/v1/users/{username}/streak
GET /api/v1/users/{username}/languages
GET /api/v1/users/{username}/achievements
GET /api/v1/users/{username}/repositories?limit=25&cursor=0`}
          </pre>
        </section>

        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            3. Cloud Firestore &amp; Vercel Deployment
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            CommitX uses Firebase Cloud Firestore across 18 normalized collections accessed server-side via the Firebase Admin SDK, paired with Auth.js GitHub OAuth and Vercel scheduled cron jobs (<code className="font-mono">/api/cron/sync</code>). See <code className="font-mono">docs/deployment.md</code> and <code className="font-mono">docs/database.md</code> for step-by-step setup.
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
