'use client';

import React, { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import type { RepositoryDoc } from '@/types/commitx';

export function RepositoriesClient({ repositories }: { repositories: RepositoryDoc[] }) {
  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'private'>('all');
  const [archivedFilter, setArchivedFilter] = useState<'active' | 'archived' | 'all'>('all');
  const [sortBy, setSortBy] = useState<'stars' | 'updated'>('stars');
  const [selectedRepo, setSelectedRepo] = useState<RepositoryDoc | null>(repositories[0] ?? null);

  const languages = useMemo(() => {
    const set = new Set<string>();
    repositories.forEach((r) => {
      if (r.primaryLanguage) set.add(r.primaryLanguage);
    });
    return Array.from(set).sort();
  }, [repositories]);

  const filtered = useMemo(() => {
    return repositories
      .filter((r) => {
        if (search.trim()) {
          const q = search.toLowerCase();
          const match =
            r.name.toLowerCase().includes(q) ||
            (r.description || '').toLowerCase().includes(q);
          if (!match) return false;
        }
        if (languageFilter !== 'all' && r.primaryLanguage !== languageFilter) return false;
        if (visibilityFilter === 'public' && r.isPrivate) return false;
        if (visibilityFilter === 'private' && !r.isPrivate) return false;
        if (archivedFilter === 'active' && r.isArchived) return false;
        if (archivedFilter === 'archived' && !r.isArchived) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'stars') return b.stargazersCount - a.stargazersCount;
        return b.pushedAt.localeCompare(a.pushedAt);
      });
  }, [repositories, search, languageFilter, visibilityFilter, archivedFilter, sortBy]);

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1322] sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter repositories by name or description..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <select
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          aria-label="Filter by language"
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          <option value="all">All Languages</option>
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>

        <select
          value={archivedFilter}
          onChange={(e) => setArchivedFilter(e.target.value as 'active' | 'archived' | 'all')}
          aria-label="Filter by archive status"
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          <option value="all">Active &amp; Archived</option>
          <option value="active">Active Only</option>
          <option value="archived">Archived Only</option>
        </select>

        <div className="flex gap-2">
          <select
            value={visibilityFilter}
            onChange={(e) => setVisibilityFilter(e.target.value as 'all' | 'public' | 'private')}
            aria-label="Filter by visibility"
            className="w-1/2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="all">All</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'stars' | 'updated')}
            aria-label="Sort repositories"
            className="w-1/2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="stars">Stars</option>
            <option value="updated">Recent</option>
          </select>
        </div>
      </div>

      {/* Split Table + Detail Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-7">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No repositories match the selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="px-4 py-3 font-medium">Repository</th>
                    <th className="px-4 py-3 font-medium">Language</th>
                    <th className="px-4 py-3 text-right font-medium">Stars</th>
                    <th className="px-4 py-3 text-right font-medium">Forks</th>
                    <th className="px-4 py-3 text-right font-medium">Issues</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                  {filtered.map((repo) => (
                    <tr
                      key={repo.id}
                      onClick={() => setSelectedRepo(repo)}
                      className={`cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/50 ${
                        selectedRepo?.id === repo.id ? 'bg-blue-50/70 dark:bg-blue-950/25' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 dark:text-white">{repo.name}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {repo.isPrivate ? 'Private' : 'Public'}
                          {repo.isArchived ? ' · Archived' : ''}
                          {repo.isFork ? ' · Fork' : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {repo.primaryLanguage || '—'}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-900 dark:text-white tabular-nums">
                        {repo.stargazersCount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                        {repo.forksCount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                        {repo.openIssuesCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-5">
          {selectedRepo ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Repository Health Detail
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                    {selectedRepo.fullName}
                  </h2>
                </div>
                <a
                  href={selectedRepo.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 shrink-0"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {selectedRepo.description || 'No description provided for this repository.'}
              </p>

              <dl className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Primary Language</dt>
                  <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                    {selectedRepo.primaryLanguage || 'Not specified'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Visibility</dt>
                  <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                    {selectedRepo.isPrivate ? 'Private (Authorized)' : 'Public'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Stars / Forks</dt>
                  <dd className="mt-1 font-mono font-medium text-slate-900 dark:text-white tabular-nums">
                    {selectedRepo.stargazersCount} / {selectedRepo.forksCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Open Issues / PRs</dt>
                  <dd className="mt-1 font-mono font-medium text-slate-900 dark:text-white tabular-nums">
                    {selectedRepo.openIssuesCount} / {selectedRepo.openPrsCount}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-500 dark:text-slate-400">Last Pushed</dt>
                  <dd className="mt-1 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                    {new Date(selectedRepo.pushedAt).toLocaleString()}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Select a repository row to inspect its health metrics.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
