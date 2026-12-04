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
  if (!d.privacy.showAchievements) {
    return NextResponse.json(
      { error: 'Achievements are hidden by profile privacy settings', code: 'METRIC_PRIVATE' },
      { status: 403, headers: guard.headers }
    );
  }

  return NextResponse.json(
    {
      version: 'v1',
      username: d.profile.username,
      unlockedCount: d.achievements.filter((a) => a.unlocked).length,
      totalCount: d.achievements.length,
      achievements: d.achievements,
    },
    { status: 200, headers: guard.headers }
  );
}
