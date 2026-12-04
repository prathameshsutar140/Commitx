'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, LogOut, Save, Trash2 } from 'lucide-react';
import type { UserPrivacySettingsDoc } from '@/types/commitx';

export function ProfileSettingsClient({
  initialPrivacy,
  username,
  isDemo,
}: {
  initialPrivacy: UserPrivacySettingsDoc;
  username: string;
  isDemo: boolean;
}) {
  const router = useRouter();
  const [privacy, setPrivacy] = useState<UserPrivacySettingsDoc>(initialPrivacy);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const toggle = (key: keyof UserPrivacySettingsDoc) => {
    setPrivacy((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    if (isDemo) {
      setSaving(false);
      setFeedback('Sign in with GitHub to persist privacy settings in Cloud Firestore.');
      return;
    }

    try {
      const res = await fetch('/api/settings/privacy', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publicProfileEnabled: privacy.publicProfileEnabled,
          showStreaks: privacy.showStreaks,
          showContributions: privacy.showContributions,
          showLanguages: privacy.showLanguages,
          showRepositories: privacy.showRepositories,
          showAchievements: privacy.showAchievements,
          showActivityScore: privacy.showActivityScore,
          showAiSummariesPublicly: privacy.showAiSummariesPublicly,
          allowAiProcessing: privacy.allowAiProcessing,
          includePrivateInAi: privacy.includePrivateInAi,
          timezone: privacy.timezone,
        }),
      });
      const data = (await res.json()) as { error?: string };
      setFeedback(res.ok ? 'Privacy preferences saved.' : data.error || 'Failed to save.');
      router.refresh();
    } catch {
      setFeedback('Network error while saving settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnect = async () => {
    await fetch('/api/auth/session-state', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  const handleDeleteAccount = async () => {
    if (isDemo) {
      setFeedback('Demo workspace has no persistent account to delete.');
      return;
    }
    const res = await fetch('/api/account', { method: 'DELETE' });
    if (res.ok) {
      router.push('/');
      router.refresh();
    } else {
      const data = (await res.json()) as { error?: string };
      setFeedback(data.error || 'Failed to delete account data.');
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Public Profile &amp; SVG Card Visibility
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Controls what appears at <code className="font-mono">/u/{username}</code>, README SVG endpoints, and <code className="font-mono">/api/v1</code>.
        </p>

        <div className="mt-5 divide-y divide-slate-200 text-sm dark:divide-slate-800">
          {(
            [
              { key: 'publicProfileEnabled', label: 'Enable Public Profile & SVG Cards' },
              { key: 'showStreaks', label: 'Display Streak Metrics Publicly' },
              { key: 'showContributions', label: 'Display Contribution Calendar & Totals' },
              { key: 'showLanguages', label: 'Display Coding DNA Language Breakdown' },
              { key: 'showRepositories', label: 'Display Public Repositories & Stars' },
              { key: 'showAchievements', label: 'Display Unlocked Achievements' },
              { key: 'showActivityScore', label: 'Display CommitX Activity Index' },
              { key: 'showAiSummariesPublicly', label: 'Display Non-Private AI Summaries Publicly' },
              { key: 'allowAiProcessing', label: 'Allow Gemini AI Insight Generation' },
              { key: 'includePrivateInAi', label: 'Include Private Repo Counts in AI (Opt-In)' },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between py-3"
            >
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                {item.label}
              </span>
              <input
                type="checkbox"
                checked={Boolean(privacy[item.key])}
                onChange={() => toggle(item.key)}
                className="h-4 w-4 accent-blue-600"
              />
            </label>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <label htmlFor="privacy-tz" className="text-xs text-slate-500 dark:text-slate-400">
              Streak Timezone:
            </label>
            <select
              id="privacy-tz"
              value={privacy.timezone}
              onChange={(e) => setPrivacy((p) => ({ ...p, timezone: e.target.value }))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="UTC">UTC</option>
              <option value="America/Los_Angeles">America/Los_Angeles</option>
              <option value="America/New_York">America/New_York</option>
              <option value="Europe/London">Europe/London</option>
              <option value="Asia/Tokyo">Asia/Tokyo</option>
              <option value="Asia/Kolkata">Asia/Kolkata</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>

        {feedback && (
          <p className="mt-3 text-xs text-blue-600 dark:text-blue-400">{feedback}</p>
        )}
      </section>

      {/* Data Export, Disconnect & Full Account Deletion */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Data Management &amp; Account Lifecycle
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Export a complete JSON snapshot of your CommitX data, revoke GitHub access, or permanently purge all records from Cloud Firestore.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a
            href="/api/account"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Data (JSON)</span>
          </a>

          {!isDemo && (
            <>
              <button
                type="button"
                onClick={handleDisconnect}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Disconnect GitHub</span>
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Account &amp; Data</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Confirm Permanent Deletion</span>
                </button>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
