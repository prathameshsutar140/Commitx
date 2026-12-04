import Link from 'next/link';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { GitHubConnectButton } from '@/components/auth/github-connect-button';
import { getCommitXSession, isGitHubOAuthConfigured } from '@/lib/auth/auth';

export default async function LoginPage() {
  const session = await getCommitXSession();
  const oauthConfigured = isGitHubOAuthConfigured();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <PublicHeader />

      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center px-6 py-16">
        <div className="grid w-full gap-8 rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0D1322] md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              GitHub OAuth Authentication
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Connect your GitHub account to CommitX
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Sign in through Auth.js with GitHub OAuth to synchronize your contribution calendar,
              repositories, Coding DNA, and verifiable achievements into Cloud Firestore.
            </p>

            <div className="space-y-2.5 pt-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <span>
                  Least-privilege default scope (<code className="font-mono">read:user user:email</code>) for public repository analytics.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <span>
                  OAuth tokens are encrypted with AES-256-GCM on the server and never exposed to browser JavaScript.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <span>
                  Revoke access or delete all stored Firestore records anytime from Profile Settings.
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 border-t border-slate-200 pt-6 dark:border-slate-800 md:col-span-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            {session ? (
              <div className="space-y-4">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  Signed in as <span className="font-mono text-blue-600 dark:text-blue-400">@{session.username}</span>
                </p>
                <Link
                  href="/dashboard"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <GitHubConnectButton />
                {!oauthConfigured && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Set <code className="font-mono">AUTH_GITHUB_ID</code> and{' '}
                    <code className="font-mono">AUTH_GITHUB_SECRET</code> in your environment to enable live GitHub sign-in.
                  </p>
                )}
              </div>
            )}

            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Want to inspect the platform before connecting?
              </p>
              <Link
                href="/dashboard"
                className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <span>Open Fictional Development Workspace (@alex-rivera-dev)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
