import Link from 'next/link';

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800/80 dark:bg-[#070B14]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">CommitX</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Your Code. Your Journey. Your Impact. Open-source developer intelligence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-slate-400">
          <Link href="/features" className="hover:text-slate-900 dark:hover:text-white">
            Features
          </Link>
          <Link href="/docs" className="hover:text-slate-900 dark:hover:text-white">
            API Docs
          </Link>
          <Link href="/pricing" className="hover:text-slate-900 dark:hover:text-white">
            Plans
          </Link>
          <Link href="/privacy" className="hover:text-slate-900 dark:hover:text-white">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-slate-900 dark:hover:text-white">
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
