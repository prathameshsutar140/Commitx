'use client';

import React, { useEffect, useState } from 'react';
import { Github, Loader2, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface GitHubConnectButtonProps {
  label?: string;
  showScopeToggle?: boolean;
  onConnected?: () => void;
  variant?: 'primary' | 'secondary';
}

export function GitHubConnectButton({
  label = 'Connect with GitHub',
  showScopeToggle = true,
  onConnected,
  variant = 'primary',
}: GitHubConnectButtonProps) {
  const router = useRouter();
  const [includePrivate, setIncludePrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        setLoading(false);
        setErrorMsg(null);
        if (onConnected) {
          onConnected();
        } else {
          router.push('/dashboard');
          router.refresh();
        }
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        setLoading(false);
        setErrorMsg(event.data?.message || 'GitHub authorization failed.');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onConnected, router]);

  const handleConnect = async () => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(
        `/api/auth/github/popup-url?include_private=${includePrivate ? 'true' : 'false'}`
      );
      const data = (await res.json()) as { url?: string; error?: string; configured?: boolean };

      if (!res.ok || !data.url) {
        setLoading(false);
        setErrorMsg(
          data.error ||
            'GitHub OAuth is not configured yet. Configure AUTH_GITHUB_ID and AUTH_GITHUB_SECRET or explore the demo workspace.'
        );
        return;
      }

      const inIframe = typeof window !== 'undefined' && window.self !== window.top;
      if (inIframe) {
        const popup = window.open(data.url, 'commitx_github_oauth', 'width=640,height=740');
        if (!popup) {
          setLoading(false);
          setErrorMsg('Popup blocked by browser. Allow popups for this preview to sign in with GitHub.');
        }
      } else {
        window.location.href = data.url;
      }
    } catch {
      setLoading(false);
      setErrorMsg('Unable to start GitHub OAuth flow.');
    }
  };

  return (
    <div className="space-y-3">
      {showScopeToggle && (
        <label className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-left text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={includePrivate}
            onChange={(e) => setIncludePrivate(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-600"
          />
          <span>
            <span className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
              <Lock className="h-3.5 w-3.5 text-slate-500" />
              Optional: Include private repository analytics (<code className="font-mono">repo</code> scope)
            </span>
            <span className="mt-1 block text-slate-500 dark:text-slate-400">
              Disabled by default (<code className="font-mono">read:user user:email</code> only). Private repos never appear on public profiles or SVG cards.
            </span>
          </span>
        </label>
      )}

      <button
        type="button"
        onClick={handleConnect}
        disabled={loading}
        className={
          variant === 'primary'
            ? 'inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60 whitespace-nowrap'
            : 'inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap'
        }
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Github className="h-4 w-4" />}
        <span>{loading ? 'Connecting to GitHub...' : label}</span>
      </button>

      {errorMsg && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
