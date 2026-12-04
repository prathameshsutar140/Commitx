'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Award,
  BarChart3,
  Clock,
  Code2,
  FolderGit2,
  History,
  KeyRound,
  LayoutDashboard,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  Sparkles,
  SquareCode,
  Sun,
  X,
} from 'lucide-react';
import { useThemeMode } from '@/components/providers/app-providers';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/galaxy', label: 'Contribution Galaxy', icon: Sparkles },
  { href: '/coding-dna', label: 'Coding DNA', icon: Code2 },
  { href: '/rhythm', label: 'Commit Rhythm', icon: Activity },
  { href: '/repositories', label: 'Repositories', icon: FolderGit2 },
  { href: '/achievements', label: 'Achievements', icon: Award },
  { href: '/insights', label: 'AI Insights', icon: Clock },
  { href: '/growth', label: 'Growth Timeline', icon: History },
  { href: '/readme-studio', label: 'README Studio', icon: SquareCode },
  { href: '/settings/api', label: 'API Settings', icon: KeyRound },
  { href: '/settings/profile', label: 'Profile Settings', icon: Settings },
] as const;

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  username: string;
  isDemo: boolean;
  lastSyncedAt: string | null;
  children: React.ReactNode;
}

export function DashboardShell({
  title,
  subtitle,
  username,
  isDemo,
  lastSyncedAt,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useThemeMode();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const handleManualSync = async () => {
    setSyncing(true);
    setSyncNotice(null);
    try {
      const res = await fetch('/api/github/sync', { method: 'POST' });
      const data = (await res.json()) as { error?: string; job?: { itemsSynced?: number } };
      if (!res.ok) {
        setSyncNotice(data.error || 'Connect GitHub to run live repository sync.');
      } else {
        setSyncNotice(`Synced ${data.job?.itemsSynced ?? 0} records from GitHub.`);
        router.refresh();
      }
    } catch {
      setSyncNotice('Unable to reach sync endpoint.');
    } finally {
      setSyncing(false);
    }
  };

  const navContent = (
    <nav className="flex flex-col gap-1 px-3 py-4" aria-label="Main Dashboard Navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap',
              active
                ? 'bg-blue-600/15 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800/80 dark:bg-[#0B111E] lg:flex">
          <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800/80">
            <Link
              href="/"
              className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap"
            >
              CommitX
            </Link>
          </div>
          <div className="flex-1 overflow-y-auto">{navContent}</div>
          <div className="border-t border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
            <div className="truncate font-medium text-slate-800 dark:text-slate-200">
              @{username}
            </div>
            <div className="mt-1 truncate">
              {isDemo ? 'Sample development workspace' : 'Connected GitHub account'}
            </div>
            <div className="mt-3 flex items-center gap-3">
              <Link
                href={`/u/${username}`}
                className="font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Public Profile
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/login" className="hover:underline">
                {isDemo ? 'Connect GitHub' : 'Account'}
              </Link>
            </div>
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/60"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 flex w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B111E]">
              <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
                <span className="text-lg font-bold text-slate-900 dark:text-white">CommitX</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close navigation"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{navContent}</div>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#070B14]/95 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="truncate">CommitX</span>
                  <span aria-hidden="true">/</span>
                  <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                    {title}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-[#0D1322] dark:text-slate-200 dark:hover:bg-slate-800"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {isDemo ? (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
                >
                  Connect GitHub
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleManualSync}
                  disabled={syncing}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={cn('h-3.5 w-3.5', syncing && 'animate-spin')} />
                  <span>{syncing ? 'Syncing...' : 'Sync GitHub'}</span>
                </button>
              )}
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8">
            <div className="mb-8 flex flex-col gap-3 border-b border-slate-200 pb-6 dark:border-slate-800/80 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
                )}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {isDemo
                  ? 'Sample fixture · @alex-rivera-dev'
                  : `Last synced: ${lastSyncedAt ? new Date(lastSyncedAt).toLocaleString() : 'Pending initial sync'}`}
              </div>
            </div>

            {isDemo && (
              <div className="mb-6 flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0D1322] dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  Viewing fictional development workspace for <strong className="font-semibold text-slate-900 dark:text-white">@alex-rivera-dev</strong>. No real GitHub activity is fabricated.
                </span>
                <Link
                  href="/login"
                  className="font-medium text-blue-600 hover:underline dark:text-blue-400 whitespace-nowrap shrink-0"
                >
                  Sign in with GitHub for live data
                </Link>
              </div>
            )}

            {syncNotice && (
              <div className="mb-6 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-xs text-blue-700 dark:text-blue-300">
                {syncNotice}
              </div>
            )}

            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
