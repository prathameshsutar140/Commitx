import { DashboardShell } from '@/components/layout/dashboard-shell';
import { RepositoriesClient } from '@/components/dashboard/repositories-client';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function RepositoriesPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  return (
    <DashboardShell
      title="Repositories"
      subtitle="Health analytics, activity recency, and language footprint across synced repositories."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <RepositoriesClient repositories={workspace.repositories} />
    </DashboardShell>
  );
}
