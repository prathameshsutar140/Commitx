'use client';

import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, Save } from 'lucide-react';
import type { SvgCardTheme, SvgCardType } from '@/types/commitx';

const CARD_OPTIONS: Array<{ id: SvgCardType; label: string; endpoint: string }> = [
  { id: 'streak', label: 'Streak Card', endpoint: 'streak' },
  { id: 'contributions', label: 'Contribution Card', endpoint: 'contributions' },
  { id: 'stats', label: 'Developer Stats Card', endpoint: 'card' },
  { id: 'coding-dna', label: 'Coding DNA Card', endpoint: 'coding-dna' },
  { id: 'repositories', label: 'Repository Stats Card', endpoint: 'repositories' },
  { id: 'achievements', label: 'Achievement Card', endpoint: 'achievements' },
  { id: 'galaxy', label: 'Contribution Galaxy Card', endpoint: 'galaxy' },
  { id: 'growth', label: 'Developer Growth Card', endpoint: 'growth' },
  { id: 'ai-insight', label: 'AI Insight Summary Card', endpoint: 'v1/cards' },
  { id: 'compact', label: 'Compact Profile Card', endpoint: 'v1/cards' },
];

const THEMES: Array<{ id: SvgCardTheme; label: string }> = [
  { id: 'obsidian', label: 'Obsidian' },
  { id: 'cobalt', label: 'Cobalt' },
  { id: 'daylight', label: 'Daylight' },
  { id: 'aurora', label: 'Aurora' },
  { id: 'amber', label: 'Amber' },
  { id: 'monochrome', label: 'Monochrome' },
];

export function ReadmeStudioClient({
  username,
  baseUrl,
  isDemo,
}: {
  username: string;
  baseUrl: string;
  isDemo: boolean;
}) {
  const [cardType, setCardType] = useState<SvgCardType>('streak');
  const [theme, setTheme] = useState<SvgCardTheme>('obsidian');
  const [accent, setAccent] = useState('3B82F6');
  const [compact, setCompact] = useState(false);
  const [hideBorder, setHideBorder] = useState(false);
  const [showIcons, setShowIcons] = useState(true);
  const [year, setYear] = useState(2026);
  const [copiedField, setCopiedField] = useState<'md' | 'url' | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const relativePath = useMemo(() => {
    const cleanAccent = /^[0-9a-fA-F]{6}$/.test(accent) ? accent : '3B82F6';
    const params = new URLSearchParams({
      theme,
      accent: cleanAccent,
      year: String(year),
      compact: String(compact),
      hide_border: String(hideBorder),
      show_icons: String(showIcons),
    });

    if (cardType === 'stats') {
      params.set('type', 'stats');
      return `/api/card/${username}?${params.toString()}`;
    }
    if (cardType === 'ai-insight' || cardType === 'compact') {
      return `/api/v1/cards/${username}/${cardType}?${params.toString()}`;
    }
    return `/api/${cardType}/${username}?${params.toString()}`;
  }, [username, cardType, theme, accent, year, compact, hideBorder, showIcons]);

  const fullUrl = `${baseUrl.replace(/\/$/, '')}${relativePath}`;
  const markdownSnippet = `![CommitX ${cardType}](${fullUrl})`;

  const copyText = async (text: string, field: 'md' | 'url') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setSaveMessage('Clipboard unavailable in this browser context.');
    }
  };

  const resetDefaults = () => {
    setCardType('streak');
    setTheme('obsidian');
    setAccent('3B82F6');
    setCompact(false);
    setHideBorder(false);
    setShowIcons(true);
    setYear(2026);
    setSaveMessage(null);
  };

  const handleSavePreset = async () => {
    setSaveMessage(null);
    if (isDemo) {
      setSaveMessage('Connect your GitHub account to save card presets to Cloud Firestore.');
      return;
    }
    try {
      const res = await fetch('/api/cards/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardType,
          theme,
          accent: /^[0-9a-fA-F]{6}$/.test(accent) ? accent : '3B82F6',
          compact,
          hideBorder,
          showIcons,
        }),
      });
      const data = (await res.json()) as { error?: string };
      setSaveMessage(res.ok ? 'Saved preset to Cloud Firestore.' : data.error || 'Save failed.');
    } catch {
      setSaveMessage('Unable to save preset right now.');
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Configuration Controls */}
      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322] lg:col-span-5">
        <div>
          <label htmlFor="studio-card-type" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Card Type (10 Available)
          </label>
          <select
            id="studio-card-type"
            value={cardType}
            onChange={(e) => setCardType(e.target.value as SvgCardType)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            {CARD_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="studio-theme" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Theme
            </label>
            <select
              id="studio-theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value as SvgCardTheme)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="studio-accent" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Accent Hex
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="studio-accent"
                type="text"
                maxLength={6}
                value={accent}
                onChange={(e) => setAccent(e.target.value.replace(/[^0-9a-fA-F]/g, '').toUpperCase())}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <span
                className="h-8 w-8 shrink-0 rounded-lg border border-slate-200 dark:border-slate-700"
                style={{ backgroundColor: `#${/^[0-9a-fA-F]{6}$/.test(accent) ? accent : '3B82F6'}` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-slate-700 dark:text-slate-300">Compact Layout</span>
            <input
              type="checkbox"
              checked={compact}
              onChange={(e) => setCompact(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-slate-700 dark:text-slate-300">Hide Outer Border</span>
            <input
              type="checkbox"
              checked={hideBorder}
              onChange={(e) => setHideBorder(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-slate-700 dark:text-slate-300">Show Metric Icons</span>
            <input
              type="checkbox"
              checked={showIcons}
              onChange={(e) => setShowIcons(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={handleSavePreset}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Preset</span>
          </button>
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {saveMessage && (
          <p className="text-xs text-blue-600 dark:text-blue-400">{saveMessage}</p>
        )}
      </section>

      {/* Live Preview & Markdown Embed */}
      <section className="space-y-5 lg:col-span-7">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Live Rendered SVG Preview
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              image/svg+xml
            </span>
          </div>

          <div className="flex min-h-[220px] items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-6 dark:border-slate-800 dark:bg-[#070B14]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={relativePath}
              alt={`CommitX ${cardType} SVG preview`}
              className="max-w-full rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                GitHub README Markdown
              </span>
              <button
                type="button"
                onClick={() => copyText(markdownSnippet, 'md')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                {copiedField === 'md' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedField === 'md' ? 'Copied Markdown' : 'Copy Markdown'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              {markdownSnippet}
            </pre>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Direct SVG Endpoint URL
              </span>
              <button
                type="button"
                onClick={() => copyText(fullUrl, 'url')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                {copiedField === 'url' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedField === 'url' ? 'Copied URL' : 'Copy SVG URL'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              {fullUrl}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
