import { DashboardShell } from '@/components/layout/dashboard-shell';
import { LanguageBarChart, LanguageDonutChart } from '@/components/charts/analytics-charts';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function CodingDnaPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  const { languages } = workspace;

  return (
    <DashboardShell
      title="Coding DNA"
      subtitle="Repository-based programming language distribution across synced repositories."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0D1322] dark:text-slate-300">
          <strong className="font-semibold text-slate-900 dark:text-white">Measurement Note:</strong>{' '}
          These figures represent <strong>repository-based language distribution</strong> calculated from committed source file bytes. They do not directly measure personal coding hours or engineering skill.
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Language Share (Donut)
            </h2>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              {languages.length} distinct languages detected
            </p>
            <LanguageDonutChart languages={languages} />
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-7">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Percentage Breakdown
            </h2>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              Weighted by repository language byte volume
            </p>
            <LanguageBarChart languages={languages} />
          </section>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
            Language Inventory
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 font-medium">Language</th>
                  <th className="py-2.5 text-right font-medium">Repositories</th>
                  <th className="py-2.5 text-right font-medium">Code Volume</th>
                  <th className="py-2.5 text-right font-medium">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {languages.map((lang) => (
                  <tr key={lang.language} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-3 font-medium text-slate-900 dark:text-white">
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: lang.color }}
                        />
                        {lang.language}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                      {lang.repoCount}
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                      {(lang.bytes / 1024).toFixed(1)} KB
                    </td>
                    <td className="py-3 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                      {lang.percentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
