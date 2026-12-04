import { DashboardShell } from '@/components/layout/dashboard-shell';
import { ProfileSettingsClient } from '@/components/settings/profile-settings-client';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function ProfileSettingsPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  return (
    <DashboardShell
      title="Profile Settings"
      subtitle="Privacy visibility controls, timezone policy, data export, and account cleanup."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <ProfileSettingsClient
        initialPrivacy={workspace.privacy}
        username={workspace.profile.username}
        isDemo={workspace.isDemo}
      />
    </DashboardShell>
  );
}
