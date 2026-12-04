import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <PublicHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-14">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          CommitX operates on least-privilege GitHub OAuth permissions and stores normalized analytics in Google Cloud Firestore.
        </p>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            1. OAuth Scopes &amp; Token Encryption
          </h2>
          <p>
            By default, CommitX requests only <code className="font-mono">read:user user:email</code> for public repository analytics. Optional private repository analytics require explicit opt-in. All OAuth access tokens are encrypted at rest with AES-256-GCM using a server-only key and are never exposed to client browsers or third-party AI APIs.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            2. AI Processing Boundaries
          </h2>
          <p>
            When Gemini AI insights are triggered, CommitX transmits only sanitized aggregate statistics. Private repository data is excluded unless you explicitly enable both private repository sync and private AI inclusion in Profile Settings.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            3. Data Export &amp; Account Deletion
          </h2>
          <p>
            You may export your stored CommitX records as JSON or trigger permanent deletion from Profile Settings at any time. Permanent deletion removes your user document, encrypted GitHub connection, repositories, snapshots, contributions, achievements, insights, API keys, and public profile from Cloud Firestore.
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
