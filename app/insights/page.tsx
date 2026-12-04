import { DashboardShell } from '@/components/layout/dashboard-shell';
import { InsightsClient } from '@/components/dashboard/insights-client';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export const dynamic = 'force-dynamic';

export default async function InsightsPage() {
  const workspace = await getWorkspaceForCurrentUser(2026);
  return (
    <DashboardShell
      title="AI Insights"
      subtitle="Gemini-powered developer observations and practical next steps from verified telemetry."
      username={workspace.profile.username}
      isDemo={workspace.isDemo}
      lastSyncedAt={workspace.profile.lastSyncedAt}
    >
      <InsightsClient
        initialInsights={workspace.insights}
        allowAiProcessing={workspace.privacy.allowAiProcessing}
        includePrivateInAi={workspace.privacy.includePrivateInAi && workspace.connection.includePrivateRepos}
      />
    </DashboardShell>
  );
}
