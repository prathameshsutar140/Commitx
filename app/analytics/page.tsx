import { DashboardShell } from '@/components/layout/dashboard-shell';
import { AnalyticsClient } from '@/components/dashboard/analytics-client';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  return (
    <DashboardShell
      title="Analytics"
      subtitle="Longitudinal contribution velocity, commit vs PR separation, and period comparisons."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <AnalyticsClient workspace={workspace} />
    </DashboardShell>
  );
}
