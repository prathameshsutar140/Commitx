'use client';

import React, { useMemo, useState } from 'react';
import { SimpleBarSeriesChart } from '@/components/charts/analytics-charts';
import { computeHourlyDistribution, computeMostActiveTime } from '@/features/analytics/engine';
import type { WorkspacePayload } from '@/types/commitx';

const TIMEZONES = [
  'UTC',
  'America/Los_Angeles',
  'America/New_York',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Kolkata',
];

export function RhythmClient({ workspace }: { workspace: WorkspacePayload }) {
  const [timezone, setTimezone] = useState<string>(workspace.privacy.timezone || 'UTC');

  const timeSummary = useMemo(
    () => computeMostActiveTime(workspace.contributionDays),
    [workspace.contributionDays]
  );

  const hourlyData = useMemo(
    () => computeHourlyDistribution(workspace.events, timezone),
    [workspace.events, timezone]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#0D1322] sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-slate-600 dark:text-slate-300">
          Descriptive rhythm telemetry across weekdays, months, and available event timestamps. Timestamps reflect GitHub push/event times, not inferred working hours.
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="rhythm-tz" className="text-xs text-slate-500 dark:text-slate-400">
            Timezone:
          </label>
          <select
            id="rhythm-tz"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Most Active Weekday</p>
          <p className="mt-2 font-mono text-xl font-bold text-slate-900 dark:text-white">
            {timeSummary.mostActiveWeekday}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Most Active Month</p>
          <p className="mt-2 font-mono text-xl font-bold text-slate-900 dark:text-white">
            {timeSummary.mostActiveMonth}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Timestamped Events</p>
          <p className="mt-2 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {workspace.events.length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Day-of-Week Distribution
          </h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Cumulative contribution volume across each day of the week.
          </p>
          <SimpleBarSeriesChart
            data={timeSummary.weekdayTotals}
            xKey="weekday"
            yKey="contributions"
            color="#3B82F6"
          />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Monthly Activity Cadence
          </h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Monthly distribution across the synced calendar window.
          </p>
          <SimpleBarSeriesChart
            data={timeSummary.monthlyTotals}
            xKey="month"
            yKey="contributions"
            color="#8B5CF6"
          />
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Hour-of-Day Event Distribution ({timezone})
        </h2>
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Computed strictly from available event timestamps returned by the GitHub Events API.
        </p>
        <SimpleBarSeriesChart data={hourlyData} xKey="hour" yKey="events" color="#0EA5E9" />
      </section>
    </div>
  );
}
