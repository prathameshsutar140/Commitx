'use client';

import React, { useMemo, useState } from 'react';
import type { ActivityEventDoc, ActivityEventType } from '@/types/commitx';
import { cn } from '@/lib/utils';

const EVENT_TYPES: Array<{ id: 'all' | ActivityEventType; label: string }> = [
  { id: 'all', label: 'All Events' },
  { id: 'push', label: 'Commits' },
  { id: 'pull_request', label: 'Pull Requests' },
  { id: 'issue', label: 'Issues' },
  { id: 'release', label: 'Releases' },
  { id: 'create_repo', label: 'Repositories' },
  { id: 'milestone', label: 'Milestones' },
];

export function GrowthClient({ events }: { events: ActivityEventDoc[] }) {
  const [typeFilter, setTypeFilter] = useState<'all' | ActivityEventType>('all');
  const [repoFilter, setRepoFilter] = useState<string>('all');
  const [selectedEvent, setSelectedEvent] = useState<ActivityEventDoc | null>(events[0] ?? null);

  const repos = useMemo(() => {
    const s = new Set<string>();
    events.forEach((e) => {
      if (e.repoName) s.add(e.repoName);
    });
    return Array.from(s).sort();
  }, [events]);

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (typeFilter !== 'all' && e.eventType !== typeFilter) return false;
      if (repoFilter !== 'all' && e.repoName !== repoFilter) return false;
      return true;
    });
  }, [events, typeFilter, repoFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
          {EVENT_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeFilter(t.id)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                typeFilter === t.id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          value={repoFilter}
          onChange={(e) => setRepoFilter(e.target.value)}
          aria-label="Filter timeline by repository"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0D1322] dark:text-white"
        >
          <option value="all">All Repositories</option>
          {repos.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0D1322] dark:text-slate-400">
              No chronological events match these filters.
            </div>
          ) : (
            filtered.map((evt) => (
              <button
                key={evt.id}
                type="button"
                onClick={() => setSelectedEvent(evt)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  selectedEvent?.id === evt.id
                    ? 'border-blue-500/50 bg-blue-50/40 dark:border-blue-500/40 dark:bg-blue-950/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0D1322] dark:hover:bg-slate-900/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="capitalize">{evt.eventType.replace('_', ' ')}</span>
                  <span className="font-mono tabular-nums">
                    {new Date(evt.occurredAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {evt.title}
                </p>
                {evt.repoName && (
                  <p className="mt-1 font-mono text-xs text-blue-600 dark:text-blue-400">
                    {evt.repoName}
                  </p>
                )}
              </button>
            ))
          )}
        </div>

        <aside className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-5">
          {selectedEvent ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">Event Inspector</p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {selectedEvent.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Occurred {new Date(selectedEvent.occurredAt).toLocaleString()} ·{' '}
                {selectedEvent.isPrivate ? 'Private' : 'Public'}
              </p>
              <p className="pt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {selectedEvent.description || 'Recorded directly from GitHub event stream.'}
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Select a timeline event to inspect details.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
