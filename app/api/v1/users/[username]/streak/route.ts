import { NextRequest, NextResponse } from 'next/server';
import { PUBLIC_API_CORS_HEADERS, validatePublicApiRequest } from '@/lib/api/v1-guard';
import { computeStreaks } from '@/features/analytics/engine';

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
  if (!d.privacy.showStreaks) {
    return NextResponse.json(
      { error: 'Streak metrics are hidden by profile privacy settings', code: 'METRIC_PRIVATE' },
      { status: 403, headers: guard.headers }
    );
  }

  const streak = computeStreaks(d.contributionDays);
  return NextResponse.json(
    {
      version: 'v1',
      username: d.profile.username,
      timezone: d.profile.timezone,
      ...streak,
    },
    { status: 200, headers: guard.headers }
  );
}
