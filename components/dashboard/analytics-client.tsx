'use client';

import React, { useMemo, useState } from 'react';
import { ContributionTrendAreaChart, SimpleBarSeriesChart } from '@/components/charts/analytics-charts';
import { computeMostActiveTime, computeStreaks } from '@/features/analytics/engine';
import type { WorkspacePayload } from '@/types/commitx';
import { cn } from '@/lib/utils';

type RangeOption = '30d' | '90d' | '365d';

export function AnalyticsClient({ workspace }: { workspace: WorkspacePayload }) {
  const [range, setRange] = useState<RangeOption>('365d');
  const [selectedYear, setSelectedYear] = useState<number>(2026);

  const availableYears = useMemo(() => {
    const yrs = new Set(workspace.snapshots.map((s) => s.year));
    if (yrs.size === 0) yrs.add(2026);
    return Array.from(yrs).sort((a, b) => b - a);
  }, [workspace.snapshots]);

  const filteredDays = useMemo(() => {
    const sorted = [...workspace.contributionDays].sort((a, b) => a.date.localeCompare(b.date));
    const sliceCount = range === '30d' ? 30 : range === '90d' ? 90 : sorted.length;
    return sorted.slice(-sliceCount);
  }, [workspace.contributionDays, range]);

  const streak = useMemo(() => computeStreaks(filteredDays), [filteredDays]);
  const timeSummary = useMemo(() => computeMostActiveTime(filteredDays), [filteredDays]);

  const activeSnap =
    workspace.snapshots.find((s) => s.year === selectedYear) ?? workspace.snapshots[0];
  const prevSnap = workspace.snapshots.find((s) => s.year === selectedYear - 1);

  const periodTotal = filteredDays.reduce((sum, d) => sum + d.count, 0);
  const yoyDelta =
    activeSnap && prevSnap && prevSnap.totalContributions > 0
      ? Number(
          (
            ((activeSnap.totalContributions - prevSnap.totalContributions) /
              prevSnap.totalContributions) *
            100
          ).toFixed(1)
        )
      : null;

  const trendSeries = useMemo(() => {
    // Group into weekly buckets for crisp readability
    const buckets: Array<{ label: string; contributions: number }> = [];
    for (let i = 0; i < filteredDays.length; i += 7) {
      const chunk = filteredDays.slice(i, i + 7);
      const sum = chunk.reduce((s, d) => s + d.count, 0);
      buckets.push({
        label: chunk[0]?.date.slice(5) || '',
        contributions: sum,
      });
    }
    return buckets;
  }, [filteredDays]);

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
          {(['30d', '90d', '365d'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                range === r
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              {r === '30d' ? 'Last 30 Days' : r === '90d' ? 'Last 90 Days' : 'Full Window'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="analytics-year" className="text-xs text-slate-500 dark:text-slate-400">
            Snapshot Year:
          </label>
          <select
            id="analytics-year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-800 dark:bg-[#0D1322] dark:text-white"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Window Contributions</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {periodTotal.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {yoyDelta !== null
              ? `${yoyDelta >= 0 ? '+' : ''}${yoyDelta}% vs ${selectedYear - 1}`
              : 'Annual comparison pending prior year'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active vs Free Days</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {streak.activeDays} / {streak.contributionFreeDays}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {streak.weeklyStreak}w weekly streak · {streak.monthlyStreak}m monthly streak
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Commits vs Collaboration</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {activeSnap?.commitContributions ?? 0} /{' '}
            {(activeSnap?.pullRequestContributions ?? 0) + (activeSnap?.reviewContributions ?? 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Commits separated from PRs &amp; code reviews
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Issue Activity</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {activeSnap?.issueContributions ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Issues opened or participated in ({selectedYear})
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-7">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Weekly Contribution Velocity
          </h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Summed daily public contributions grouped in 7-day intervals.
          </p>
          <ContributionTrendAreaChart data={trendSeries} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Monthly Totals
          </h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Peak month: {timeSummary.mostActiveMonth} · Peak weekday: {timeSummary.mostActiveWeekday}
          </p>
          <SimpleBarSeriesChart
            data={timeSummary.monthlyTotals}
            xKey="month"
            yKey="contributions"
          />
        </section>
      </div>

      {/* Metric Methodology Reference */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          How CommitX Calculates Analytics
        </h2>
        <div className="mt-4 grid gap-4 text-xs text-slate-600 dark:text-slate-400 md:grid-cols-3">
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-200">
              Contributions vs Commits
            </p>
            <p className="mt-1 leading-relaxed">
              GitHub contributions combine commits, pull requests, issues, and PR reviews. CommitX
              displays each category separately whenever the GitHub GraphQL API exposes them.
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-200">
              Streak Timezone Policy
            </p>
            <p className="mt-1 leading-relaxed">
              Streaks evaluate contiguous YYYY-MM-DD calendar days. Today&apos;s streak stays active
              through yesterday until the current day concludes in your selected timezone.
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-200">
              Public vs Private Boundaries
            </p>
            <p className="mt-1 leading-relaxed">
              Only public repository metrics are synced by default. Private repository statistics
              require explicit opt-in and are never shown on public endpoints.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
