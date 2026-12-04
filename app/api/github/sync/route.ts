import { NextRequest, NextResponse } from 'next/server';
import { getCommitXSession } from '@/lib/auth/auth';
import { runGitHubSyncForUser } from '@/features/github/sync';
import { checkRateLimit } from '@/lib/security/rate-limit';

export async function POST(req: NextRequest) {
  const session = await getCommitXSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Connect a GitHub account to trigger live repository synchronization.' },
      { status: 401 }
    );
  }

  const rate = checkRateLimit(`sync:${session.userId}`, { limit: 6, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Please wait a moment before triggering another manual sync.' },
      { status: 429, headers: rate.headers }
    );
  }

  let year: number | undefined;
  try {
    const body = (await req.json()) as { year?: number };
    if (typeof body?.year === 'number' && body.year >= 2008 && body.year <= 2030) {
      year = body.year;
    }
  } catch {
    // Empty body is fine
  }

  const job = await runGitHubSyncForUser({
    userId: session.userId,
    username: session.username,
    trigger: 'manual',
    year,
  });

  if (job.status === 'failed') {
    return NextResponse.json({ error: job.errorMessage || 'Sync failed', job }, { status: 502 });
  }

  return NextResponse.json({ synced: true, job });
}
