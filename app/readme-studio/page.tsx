import { DashboardShell } from '@/components/layout/dashboard-shell';
import { ReadmeStudioClient } from '@/components/readme-studio/readme-studio-client';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function ReadmeStudioPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';

  return (
    <DashboardShell
      title="README Studio"
      subtitle="Configure, preview, and copy dynamic SVG card embeds for your GitHub profile README."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <ReadmeStudioClient
        username={workspace.profile.username}
        baseUrl={baseUrl}
        isDemo={workspace.isDemo}
      />
    </DashboardShell>
  );
}
