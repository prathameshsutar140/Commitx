import Link from 'next/link';
import Image from 'next/image';
import { Award, ExternalLink, Flame, FolderGit2, GitPullRequest, Star } from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { ContributionHeatmap } from '@/components/charts/contribution-heatmap';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function DashboardOverviewPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  const { profile, metrics, scoreBreakdown, snapshots, contributionDays, repositories, languages, achievements } =
    workspace;
  const currentSnap = snapshots[0];
  const unlockedAchievements = achievements.filter((a) => a.unlocked);

  return (
    <DashboardShell
      title="Overview"
      subtitle="Consolidated GitHub telemetry, streak status, and verifiable developer milestones."
      username={profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={profile.lastSyncedAt}
    >
      {/* Profile Summary Header */}
      <section className="mb-8 flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-800 dark:border-slate-700">
            {profile.avatarUrl ? (
              <Image
                src={profile.avatarUrl}
                alt={profile.displayName}
                fill
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-lg font-bold text-white">
                {profile.displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {profile.displayName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              @{profile.username}
              {profile.location ? ` · ${profile.location}` : ''}
              {profile.company ? ` · ${profile.company}` : ''}
            </p>
            {profile.bio && (
              <p className="mt-1.5 max-w-2xl text-xs text-slate-600 dark:text-slate-300">
                {profile.bio}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href={`/u/${profile.username}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <span>Public Profile</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/readme-studio"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500 whitespace-nowrap"
          >
            <span>Build README Cards</span>
          </Link>
        </div>
      </section>

      {/* Primary KPI Grid */}
      <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Public Contributions</span>
            <GitPullRequest className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {metrics.totalContributions.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.activeDays} active days · {currentSnap?.pullRequestContributions ?? 0} PRs
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Current / Longest Streak</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {metrics.currentStreak}d / {metrics.longestStreak}d
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Evaluated in {profile.timezone} calendar dates
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Repositories &amp; Stars</span>
            <Star className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {metrics.publicRepos} repos · ★ {metrics.totalStars.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.totalForks.toLocaleString()} community forks
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Unlocked Achievements</span>
            <Award className="h-4 w-4 text-purple-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {unlockedAchievements.length} / {achievements.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Top stack: {languages[0]?.language || 'N/A'}
          </p>
        </div>
      </section>

      {/* Contribution Calendar */}
      <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Contribution Calendar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Combines commits, pull requests, issues, and reviews recorded per UTC day.
            </p>
          </div>
          <Link
            href="/galaxy"
            className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            Full Galaxy View →
          </Link>
        </div>
        <ContributionHeatmap days={contributionDays} />
      </section>

      {/* Split: Top Repositories + Transparent Activity Index */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Top Repositories
              </h2>
            </div>
            <Link
              href="/repositories"
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              All {repositories.length} repos →
            </Link>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
            {repositories.slice(0, 5).map((repo) => (
              <div key={repo.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="truncate text-sm font-medium text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                  >
                    {repo.name}
                  </a>
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {repo.primaryLanguage || 'Mixed'} · {repo.description || 'No description'}
                  </p>
                </div>
                <div className="shrink-0 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  ★ {repo.stargazersCount} · {repo.forksCount} forks
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              CommitX Activity Index
            </h2>
            <span className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400 tabular-nums">
              {scoreBreakdown.total} / 100
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {scoreBreakdown.methodologyNote}
          </p>

          <div className="mt-5 space-y-3.5">
            {scoreBreakdown.components.map((c) => (
              <div key={c.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{c.label}</span>
                  <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                    {c.score} / {c.maxScore}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                    style={{ width: `${Math.round((c.score / c.maxScore) * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{c.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
