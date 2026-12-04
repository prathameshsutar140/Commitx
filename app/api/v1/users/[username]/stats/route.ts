import { NextRequest, NextResponse } from 'next/server';
import { PUBLIC_API_CORS_HEADERS, validatePublicApiRequest } from '@/lib/api/v1-guard';

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: PUBLIC_API_CORS_HEADERS });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const guard = await validatePublicApiRequest(req, username);
  if (!guard.ok) return guard.response;

  const d = guard.data;
  return NextResponse.json(
    {
      version: 'v1',
      username: d.profile.username,
      displayName: d.profile.displayName,
      avatarUrl: d.profile.avatarUrl,
      githubUrl: d.profile.githubUrl,
      lastSyncedAt: d.profile.lastSyncedAt,
      metrics: d.metrics,
      activityIndex: d.privacy.showActivityScore ? d.scoreBreakdown : null,
    },
    { status: 200, headers: guard.headers }
  );
}
