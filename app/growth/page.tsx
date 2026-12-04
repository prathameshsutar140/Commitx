import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GrowthClient } from '@/components/dashboard/growth-client';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function GrowthPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  return (
    <DashboardShell
      title="Growth Timeline"
      subtitle="Chronological log of releases, repository creation, pull requests, and milestones."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <GrowthClient events={workspace.events} />
    </DashboardShell>
  );
}
