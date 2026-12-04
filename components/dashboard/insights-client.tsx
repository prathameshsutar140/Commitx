'use client';

import React, { useState } from 'react';
import { Loader2, Send, Sparkles } from 'lucide-react';
import type { AIInsightDoc } from '@/types/commitx';

const PRESETS: Array<{ kind: AIInsightDoc['kind']; label: string; prompt: string }> = [
  {
    kind: 'summary',
    label: 'Activity Summary',
    prompt: 'Summarize my recent GitHub activity and highlight key contribution patterns.',
  },
  {
    kind: 'trends',
    label: 'Contribution Trends',
    prompt: 'Identify shifts in my recent contribution cadence and streak consistency.',
  },
  {
    kind: 'languages',
    label: 'Language Distribution',
    prompt: 'Explain my repository-based programming language distribution and stack balance.',
  },
  {
    kind: 'repositories',
    label: 'Repository Overview',
    prompt: 'Which of my repositories received the most community traction and activity?',
  },
  {
    kind: 'monthly_report',
    label: 'Monthly Progress Report',
    prompt: 'Generate a concise monthly developer progress report with practical next steps.',
  },
];

export function InsightsClient({
  initialInsights,
  allowAiProcessing,
  includePrivateInAi,
}: {
  initialInsights: AIInsightDoc[];
  allowAiProcessing: boolean;
  includePrivateInAi: boolean;
}) {
  const [insights, setInsights] = useState<AIInsightDoc[]>(initialInsights);
  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runInsight = async (kind: AIInsightDoc['kind'], prompt: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, prompt }),
      });
      const data = (await res.json()) as { insight?: AIInsightDoc; error?: string };
      if (!res.ok || !data.insight) {
        setErrorMsg(data.error || 'Unable to generate AI insight right now.');
      } else {
        setInsights((prev) => [data.insight!, ...prev]);
        if (kind === 'qa') setCustomPrompt('');
      }
    } catch {
      setErrorMsg('Network error while contacting Gemini insight endpoint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Safety & Data Scope Notice */}
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0D1322] dark:text-slate-300">
        <strong className="font-semibold text-slate-900 dark:text-white">AI Safety &amp; Privacy:</strong>{' '}
        Server-side Gemini analysis receives only sanitized aggregate metrics. OAuth tokens are never sent to Gemini.{' '}
        {includePrivateInAi
          ? 'Private repository summaries are opted in.'
          : 'Private repository data is strictly excluded.'}
      </div>

      {/* Preset Triggers & Natural-Language Question Box */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.kind}
              type="button"
              disabled={loading || !allowAiProcessing}
              onClick={() => runInsight(p.kind, p.prompt)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {p.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (customPrompt.trim().length >= 3) {
              void runInsight('qa', customPrompt.trim());
            }
          }}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Ask a question about your analytics (e.g. Suggest a practical open-source learning goal)..."
            disabled={loading || !allowAiProcessing}
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading || !allowAiProcessing || customPrompt.trim().length < 3}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>{loading ? 'Analyzing...' : 'Generate Insight'}</span>
          </button>
        </form>

        {!allowAiProcessing && (
          <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
            AI insight processing is currently disabled in Profile Settings.
          </p>
        )}

        {errorMsg && (
          <p className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
          </p>
        )}
      </section>

      {/* Insights Feed */}
      <div className="space-y-4">
        {insights.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0D1322] dark:text-slate-400">
            No AI reports generated yet. Choose an analysis preset or ask a question above.
          </div>
        ) : (
          insights.map((ins) => (
            <article
              key={ins.id}
              className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 text-xs dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI-Generated · {ins.model}
                </span>
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {new Date(ins.createdAt).toLocaleString()}
                </span>
              </div>

              <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                Prompt: {ins.prompt}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-900 dark:text-white">
                {ins.summary}
              </p>

              <div className="mt-5 grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                    Verified Observations
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {ins.observations.map((obs, idx) => (
                      <li key={idx}>• {obs}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                    Practical Suggestions
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {ins.suggestions.map((sug, idx) => (
                      <li key={idx}>• {sug}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="mt-4 border-t border-slate-200 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Data Scope: {ins.dataCaveats}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
