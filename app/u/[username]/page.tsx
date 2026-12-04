import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ExternalLink, Lock } from 'lucide-react';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { ContributionHeatmap } from '@/components/charts/contribution-heatmap';
import { getPublicDeveloperData } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function PublicDeveloperProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const result = await getPublicDeveloperData(username, 2026);

  if (!result.found) {
    notFound();
  }

  if (!result.isPublic || !result.data) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
        <PublicHeader />
        <main className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
          <Lock className="h-8 w-8 text-slate-400" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
            This developer profile is private
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            @{username} has disabled public profile visibility in CommitX privacy settings.
          </p>
          <Link
            href="/"
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-medium text-white hover:bg-blue-500"
          >
            Return to CommitX
          </Link>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const d = result.data;
  const { profile, metrics, privacy, repositories, languages, achievements, contributionDays } = d;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <PublicHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-6 py-12">
        {/* Profile Banner */}
        <section className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-800 dark:border-slate-700">
              {profile.avatarUrl ? (
                <Image
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xl font-bold text-white">
                  {profile.displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {profile.displayName}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                @{profile.username}
                {profile.location ? ` · ${profile.location}` : ''}
                {profile.followers ? ` · ${profile.followers} followers` : ''}
              </p>
              {profile.bio && (
                <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 shrink-0"
          >
            <span>GitHub Profile</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </section>

        {/* Approved Public Stats */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {privacy.showContributions && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Public Contributions</p>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {metrics.totalContributions.toLocaleString()}
              </p>
            </div>
          )}
          {privacy.showStreaks && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Current / Longest Streak</p>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {metrics.currentStreak}d / {metrics.longestStreak}d
              </p>
            </div>
          )}
          {privacy.showRepositories && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Public Repos &amp; Stars</p>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {metrics.publicRepos} · ★ {metrics.totalStars}
              </p>
            </div>
          )}
          {privacy.showActivityScore && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
              <p className="text-xs text-slate-500 dark:text-slate-400">CommitX Activity Index</p>
              <p className="mt-2 font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                {metrics.activityIndex} / 100
              </p>
            </div>
          )}
        </section>

        {privacy.showContributions && contributionDays.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
            <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
              Contribution Calendar
            </h2>
            <ContributionHeatmap days={contributionDays} />
          </section>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {privacy.showLanguages && languages.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Coding DNA (Public Repositories)
              </h2>
              <div className="mt-4 space-y-3">
                {languages.slice(0, 6).map((l) => (
                  <div key={l.language}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {l.language}
                      </span>
                      <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {l.percentage}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${l.percentage}%`, backgroundColor: l.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {privacy.showRepositories && repositories.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Featured Public Repositories
              </h2>
              <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                {repositories.slice(0, 5).map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-4 py-2.5 text-xs">
                    <a
                      href={r.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                    >
                      {r.name}
                    </a>
                    <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {r.primaryLanguage || 'Mixed'} · ★ {r.stargazersCount}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {privacy.showAchievements && achievements.filter((a) => a.unlocked).length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
            <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
              Verified Achievements
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {achievements
                .filter((a) => a.unlocked)
                .map((a) => (
                  <div
                    key={a.id}
                    className="rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800"
                  >
                    <p className="font-semibold text-slate-900 dark:text-white">{a.name}</p>
                    <p className="mt-1 text-slate-500 dark:text-slate-400">{a.rarity}</p>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* Embedded SVG Cards */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
            Shareable README Cards
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/streak/${profile.username}?theme=obsidian`}
              alt={`${profile.username} Streak Card`}
              className="w-full rounded-xl"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/coding-dna/${profile.username}?theme=obsidian`}
              alt={`${profile.username} Coding DNA Card`}
              className="w-full rounded-xl"
            />
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
