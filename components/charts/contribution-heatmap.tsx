'use client';

import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { computeMostActiveTime } from '@/features/analytics/engine';
import type { ContributionDayDoc } from '@/types/commitx';
import { cn } from '@/lib/utils';

type ViewMode = 'calendar' | 'galaxy' | 'monthly';

interface ContributionHeatmapProps {
  days: ContributionDayDoc[];
  defaultMode?: ViewMode;
  allowModeSwitch?: boolean;
}

const LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-slate-200 dark:bg-slate-800/80',
  1: 'bg-blue-200 dark:bg-blue-950',
  2: 'bg-blue-400 dark:bg-blue-700',
  3: 'bg-blue-500 dark:bg-blue-500',
  4: 'bg-blue-700 dark:bg-blue-300',
};

export function ContributionHeatmap({
  days,
  defaultMode = 'calendar',
  allowModeSwitch = true,
}: ContributionHeatmapProps) {
  const [mode, setMode] = useState<ViewMode>(defaultMode);
  const [selectedDay, setSelectedDay] = useState<ContributionDayDoc | null>(
    days.length > 0 ? days[days.length - 1] : null
  );

  const weeks = useMemo(() => {
    const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
    const cols: ContributionDayDoc[][] = [];
    let currentWeek: ContributionDayDoc[] = [];

    for (const day of sorted) {
      if (currentWeek.length === 0 && day.weekday > 0) {
        // Pad initial week alignment
        for (let pad = 0; pad < day.weekday; pad++) {
          currentWeek.push({
            id: `pad-${pad}-${day.date}`,
            userId: day.userId,
            username: day.username,
            date: '',
            year: day.year,
            count: 0,
            level: 0,
            weekday: pad,
          });
        }
      }
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        cols.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) cols.push(currentWeek);
    return cols;
  }, [days]);

  const timeSummary = useMemo(() => computeMostActiveTime(days), [days]);

  // Galaxy orbital points computed deterministically from real days
  const galaxyPoints = useMemo(() => {
    const active = days.filter((d) => d.count > 0);
    return active.map((d, idx) => {
      const ratio = idx / Math.max(1, active.length);
      const angle = ratio * Math.PI * 10 + d.weekday * 0.45;
      const radius = 26 + ratio * 128;
      const cx = 200 + Math.cos(angle) * radius;
      const cy = 165 + Math.sin(angle) * (radius * 0.62);
      const size = 1.8 + d.level * 1.15;
      return { day: d, cx, cy, size };
    });
  }, [days]);

  if (days.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0D1322] dark:text-slate-400">
        No contribution calendar records available for this period yet. Connect GitHub and run a sync to populate daily activity.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {allowModeSwitch && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {(
              [
                { id: 'calendar', label: 'Classic Calendar' },
                { id: 'galaxy', label: 'Galaxy View' },
                { id: 'monthly', label: 'Monthly Summary' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                  mode === tab.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {selectedDay && selectedDay.date && (
            <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              Selected: <span className="font-mono font-semibold text-slate-900 dark:text-white">{selectedDay.date}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                {selectedDay.count} {selectedDay.count === 1 ? 'contribution' : 'contributions'}
              </span>
            </div>
          )}
        </div>
      )}

      {mode === 'calendar' && (
        <div className="overflow-x-auto pb-2">
          <div className="inline-flex gap-1" role="grid" aria-label="Contribution Heatmap">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1">
                {week.map((day, dIdx) =>
                  day.date ? (
                    <button
                      key={day.date}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      title={`${day.date}: ${day.count} contributions`}
                      aria-label={`${day.date}: ${day.count} contributions`}
                      className={cn(
                        'h-3 w-3 rounded-[2.5px] transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                        LEVEL_COLORS[day.level],
                        selectedDay?.date === day.date && 'ring-2 ring-slate-900 dark:ring-white'
                      )}
                    />
                  ) : (
                    <span key={`empty-${wIdx}-${dIdx}`} className="h-3 w-3" />
                  )
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Click any day cell to inspect exact count</span>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span key={lvl} className={cn('h-2.5 w-2.5 rounded-[2px]', LEVEL_COLORS[lvl])} />
              ))}
              <span>More</span>
            </div>
          </div>
        </div>
      )}

      {mode === 'galaxy' && (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-[#070B14] p-4 dark:border-slate-800">
          <svg
            viewBox="0 0 400 330"
            className="mx-auto h-72 w-full max-w-xl"
            role="img"
            aria-label="Contribution Galaxy Starfield Visualization"
          >
            <circle cx="200" cy="165" r="46" fill="none" stroke="#1E293B" strokeDasharray="3 4" />
            <circle cx="200" cy="165" r="96" fill="none" stroke="#1E293B" strokeDasharray="3 4" />
            <circle cx="200" cy="165" r="144" fill="none" stroke="#1E293B" strokeDasharray="3 4" />
            <circle cx="200" cy="165" r="5" fill="#60A5FA" />
            {galaxyPoints.map((pt) => (
              <circle
                key={pt.day.date}
                cx={pt.cx}
                cy={pt.cy}
                r={pt.size}
                fill={
                  pt.day.level === 4
                    ? '#93C5FD'
                    : pt.day.level === 3
                      ? '#60A5FA'
                      : pt.day.level === 2
                        ? '#3B82F6'
                        : '#1D4ED8'
                }
                opacity={selectedDay?.date === pt.day.date ? 1 : 0.82}
                className="cursor-pointer transition-opacity hover:opacity-100"
                onClick={() => setSelectedDay(pt.day)}
              >
                <title>{`${pt.day.date}: ${pt.day.count} contributions`}</title>
              </circle>
            ))}
          </svg>
          <p className="mt-2 text-center text-xs text-slate-400">
            Each star represents an active contribution day plotted radially across the selected period; star radius scales with contribution intensity.
          </p>
        </div>
      )}

      {mode === 'monthly' && (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeSummary.monthlyTotals} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#1E293B',
                  borderRadius: '8px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="contributions" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
