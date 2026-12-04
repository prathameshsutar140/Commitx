'use client';

import React, { useEffect, useState } from 'react';
import { Copy, KeyRound, Plus, Trash2 } from 'lucide-react';

interface ApiKeySummary {
  id: string;
  name: string;
  prefix: string;
  status: 'active' | 'revoked';
  lastUsedAt: string | null;
  createdAt: string;
}

export function ApiSettingsClient({
  username,
  baseUrl,
  isDemo,
}: {
  username: string;
  baseUrl: string;
  isDemo: boolean;
}) {
  const [keys, setKeys] = useState<ApiKeySummary[]>([]);
  const [keyName, setKeyName] = useState('');
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isDemo) return;
    fetch('/api/settings/api-keys')
      .then((r) => r.json())
      .then((d: { keys?: ApiKeySummary[] }) => {
        if (Array.isArray(d.keys)) setKeys(d.keys);
      })
      .catch(() => {});
  }, [isDemo]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setNewSecret(null);

    if (isDemo) {
      setStatusMsg('Connect a GitHub account to issue persistent API keys.');
      return;
    }

    const res = await fetch('/api/settings/api-keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: keyName.trim() }),
    });
    const data = (await res.json()) as {
      key?: ApiKeySummary;
      secretOnce?: string;
      error?: string;
    };

    if (!res.ok || !data.key) {
      setStatusMsg(data.error || 'Could not create API key.');
      return;
    }

    setKeys((prev) => [data.key!, ...prev]);
    setNewSecret(data.secretOnce || null);
    setKeyName('');
  };

  const handleRevoke = async (id: string) => {
    const res = await fetch(`/api/settings/api-keys?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setKeys((prev) => prev.map((k) => (k.id === id ? { ...k, status: 'revoked' } : k)));
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Public Developer API (v1)
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Anonymous requests allow 30 req/min. Presenting an active <code className="font-mono">x-api-key</code> header raises the limit to 300 req/min.
        </p>

        <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
{`curl -s "${baseUrl.replace(/\/$/, '')}/api/v1/users/${username}/stats"
curl -s "${baseUrl.replace(/\/$/, '')}/api/v1/users/${username}/streak"
curl -s "${baseUrl.replace(/\/$/, '')}/api/v1/users/${username}/languages"`}
        </pre>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Developer API Keys
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          CommitX stores only SHA-256 hashes. Secrets are displayed once upon generation.
        </p>

        <form onSubmit={handleCreate} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={keyName}
            onChange={(e) => setKeyName(e.target.value)}
            placeholder="Key label (e.g. Portfolio Site Build)"
            required
            minLength={2}
            maxLength={80}
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Generate API Key</span>
          </button>
        </form>

        {newSecret && (
          <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs">
            <p className="font-semibold text-emerald-700 dark:text-emerald-300">
              Copy your API key now — it will never be shown again:
            </p>
            <div className="mt-2 flex items-center justify-between gap-2 rounded bg-slate-900 px-3 py-2 font-mono text-white">
              <span className="truncate">{newSecret}</span>
              <button
                type="button"
                onClick={() => void navigator.clipboard.writeText(newSecret)}
                className="shrink-0 text-blue-400 hover:text-blue-300"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {statusMsg && (
          <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">{statusMsg}</p>
        )}

        <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
          {keys.length === 0 ? (
            <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
              No API keys generated for this account yet.
            </p>
          ) : (
            keys.map((k) => (
              <div key={k.id} className="flex items-center justify-between gap-4 py-3 text-xs">
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">{k.name}</p>
                  <p className="mt-0.5 font-mono text-slate-500 dark:text-slate-400">
                    {k.prefix}•••• · {k.status} · Created {new Date(k.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {k.status === 'active' && (
                  <button
                    type="button"
                    onClick={() => void handleRevoke(k.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Revoke</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
