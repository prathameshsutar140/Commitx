import { DashboardShell } from '@/components/layout/dashboard-shell';
import { RhythmClient } from '@/components/dashboard/rhythm-client';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function RhythmPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  return (
    <DashboardShell
      title="Commit Rhythm"
      subtitle="Descriptive weekly, monthly, and timestamped activity distributions."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <RhythmClient workspace={workspace} />
    </DashboardShell>
  );
}
