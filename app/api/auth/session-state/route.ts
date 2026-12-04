import { NextResponse } from 'next/server';
import { getCommitXSession, isGitHubOAuthConfigured, POPUP_SESSION_COOKIE } from '@/lib/auth/auth';
import { COLLECTIONS, getAdminDb, isFirestorePermissionError } from '@/lib/firebase/admin';

export async function GET() {
  const session = await getCommitXSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    oauthConfigured: isGitHubOAuthConfigured(),
    user: session,
  });
}

export async function POST() {
  const session = await getCommitXSession();
  if (session) {
    const db = getAdminDb();
    if (db) {
      try {
        await db.collection(COLLECTIONS.GITHUB_CONNECTIONS).doc(session.userId).set(
          {
            status: 'revoked',
            encryptedAccessToken: '',
            iv: '',
            authTag: '',
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
        const auditRef = db.collection(COLLECTIONS.AUDIT_LOGS).doc();
        await auditRef.set({
          id: auditRef.id,
          userId: session.userId,
          action: 'github_disconnected',
          target: session.username,
          createdAt: new Date().toISOString(),
        });
      } catch (err) {
        if (!isFirestorePermissionError(err)) {
          throw err;
        }
      }
    }
  }

  const res = NextResponse.json({ disconnected: true });
  res.cookies.delete(POPUP_SESSION_COOKIE);
  res.cookies.delete('__Secure-authjs.session-token');
  res.cookies.delete('authjs.session-token');
  return res;
}
