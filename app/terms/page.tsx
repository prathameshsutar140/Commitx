import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <PublicHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-14">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Terms of Service
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          CommitX is provided as an open-source developer analytics platform under the MIT License.
        </p>
        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            1. GitHub API Compliance
          </h2>
          <p>
            CommitX respects GitHub API rate limits and displays verifiable data retrieved through authorized GitHub REST and GraphQL endpoints. Derived metrics such as the CommitX Activity Index are clearly labeled as product-created summaries and are not official GitHub scores.
          </p>
        </section>
        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            2. Public API Usage
          </h2>
          <p>
            Public REST endpoints and SVG card routes are subject to rate limits (30 req/min anonymous, 300 req/min with a valid API key) and honor each developer&apos;s privacy configuration.
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
