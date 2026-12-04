import { DashboardShell } from '@/components/layout/dashboard-shell';
import { ApiSettingsClient } from '@/components/settings/api-settings-client';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function ApiSettingsPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';

  return (
    <DashboardShell
      title="API Settings"
      subtitle="Manage hashed CommitX API keys and inspect read-only v1 developer endpoints."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <ApiSettingsClient
        username={workspace.profile.username}
        baseUrl={baseUrl}
        isDemo={workspace.isDemo}
      />
    </DashboardShell>
  );
}
