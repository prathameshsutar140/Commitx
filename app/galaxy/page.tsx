import Image from 'next/image';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { ContributionHeatmap } from '@/components/charts/contribution-heatmap';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function GalaxyPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  return (
    <DashboardShell
      title="Contribution Galaxy"
      subtitle="Interactive heatmap, orbital galaxy starfield, and monthly contribution summaries."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <div className="space-y-6">
        <div className="relative h-44 overflow-hidden rounded-xl border border-slate-200 bg-[#070B14] dark:border-slate-800">
          <Image
            src="/images/galaxy_constellation_banner_1796351297577.jpg"
            alt="Contribution Galaxy orbital telemetry backdrop"
            fill
            referrerPolicy="no-referrer"
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070B14]/90 via-[#070B14]/60 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-center px-6">
            <p className="text-xs font-medium text-blue-300">
              {workspace.metrics.activeDays} Active Days · {workspace.metrics.totalContributions.toLocaleString()} Contributions
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Visualizing daily engineering cadence
            </h2>
            <p className="mt-1 max-w-lg text-xs text-slate-300">
              Switch between Classic Calendar, Galaxy View, and Monthly Summary below. Click any day to inspect exact contribution counts.
            </p>
          </div>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1322]">
          <ContributionHeatmap days={workspace.contributionDays} defaultMode="galaxy" />
        </section>
      </div>
    </DashboardShell>
  );
}
