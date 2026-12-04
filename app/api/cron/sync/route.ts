import { NextRequest, NextResponse } from 'next/server';
import { COLLECTIONS, getAdminDb, isFirestorePermissionError } from '@/lib/firebase/admin';
import { safeCompare } from '@/lib/security/encryption';
import { runGitHubSyncForUser } from '@/features/github/sync';

async function handleCronSync(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() || '';

  if (!cronSecret || !authHeader || !safeCompare(authHeader, cronSecret)) {
    return NextResponse.json({ error: 'Unauthorized cron invocation' }, { status: 401 });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Firestore Admin SDK unavailable' }, { status: 503 });
  }

  try {
    const activeConns = await db
      .collection(COLLECTIONS.GITHUB_CONNECTIONS)
      .where('status', '==', 'connected')
      .limit(20)
      .get();

    const results = [];
    for (const doc of activeConns.docs) {
      const conn = doc.data();
      const job = await runGitHubSyncForUser({
        userId: conn.userId,
        username: conn.username,
        trigger: 'cron',
      });
      results.push({ username: conn.username, status: job.status, itemsSynced: job.itemsSynced });
    }

    return NextResponse.json({ executedAt: new Date().toISOString(), processed: results.length, results });
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return NextResponse.json({ error: 'Firestore permissions required for cron sync' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Cron sync failed' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  return handleCronSync(req);
}

export async function POST(req: NextRequest) {
  return handleCronSync(req);
}
