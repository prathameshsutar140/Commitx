import { Award, CheckCircle2, Lock } from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function AchievementsPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  const unlockedCount = workspace.achievements.filter((a) => a.unlocked).length;

  return (
    <DashboardShell
      title="Achievements"
      subtitle="Verifiable developer badges computed deterministically from synced GitHub activity."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#0D1322]">
          <div className="flex items-center gap-3">
            <Award className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-medium text-slate-900 dark:text-white tabular-nums">
              {unlockedCount} of {workspace.achievements.length} Achievements Unlocked
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Zero duplicate awards · Backed by verifiable repository and streak criteria
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspace.achievements.map((ach) => (
            <div
              key={ach.id}
              className={`rounded-xl border p-5 transition-colors ${
                ach.unlocked
                  ? 'border-blue-500/35 bg-white dark:border-blue-500/30 dark:bg-[#0D1322]'
                  : 'border-slate-200 bg-slate-100/70 opacity-75 dark:border-slate-800/80 dark:bg-[#0A0F1B]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {ach.name}
                </h2>
                {ach.unlocked ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-label="Unlocked" />
                ) : (
                  <Lock className="h-4 w-4 shrink-0 text-slate-400" aria-label="Locked" />
                )}
              </div>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {ach.category} · {ach.rarity}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {ach.description}
              </p>

              <div className="mt-4 border-t border-slate-200 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400 tabular-nums">
                <div>Criteria: {ach.criteria}</div>
                {ach.unlocked && ach.unlockedAt && (
                  <div className="mt-1 text-blue-600 dark:text-blue-400">
                    Unlocked {new Date(ach.unlockedAt).toLocaleDateString()} · Observed: {ach.evidenceValue}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
