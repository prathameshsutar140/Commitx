import { NextResponse } from 'next/server';
import { getCommitXSession, POPUP_SESSION_COOKIE } from '@/lib/auth/auth';
import { deleteUserWorkspaceData, isFirestorePermissionError } from '@/lib/firebase/admin';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export async function GET() {
  const workspace = await getWorkspaceForCurrentUser();
  const exportPayload = {
    exportedAt: new Date().toISOString(),
    source: workspace.sourceLabel,
    profile: workspace.profile,
    metrics: workspace.metrics,
    privacy: workspace.privacy,
    repositories: workspace.repositories,
    snapshots: workspace.snapshots,
    achievements: workspace.achievements.filter((a) => a.unlocked),
    insights: workspace.insights,
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="commitx-export-${workspace.profile.username}.json"`,
    },
  });
}

export async function DELETE() {
  const session = await getCommitXSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const deletedDocuments = await deleteUserWorkspaceData(session.userId, session.username);
    const res = NextResponse.json({
      deleted: true,
      deletedDocuments,
      message: 'Account and all associated CommitX Firestore records have been removed.',
    });
    res.cookies.delete(POPUP_SESSION_COOKIE);
    res.cookies.delete('__Secure-authjs.session-token');
    res.cookies.delete('authjs.session-token');
    return res;
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return NextResponse.json({ error: 'Firestore permissions required for account deletion' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Failed to delete account data' }, { status: 500 });
  }
}
