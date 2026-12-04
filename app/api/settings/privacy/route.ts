import { NextRequest, NextResponse } from 'next/server';
import { getCommitXSession } from '@/lib/auth/auth';
import { COLLECTIONS, getAdminDb, isFirestorePermissionError } from '@/lib/firebase/admin';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';
import { privacySettingsUpdateSchema } from '@/lib/validation/schemas';

export async function GET() {
  const workspace = await getWorkspaceForCurrentUser();
  return NextResponse.json({ privacy: workspace.privacy });
}

export async function PATCH(req: NextRequest) {
  const session = await getCommitXSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Sign in with GitHub to persist privacy preferences.' },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = privacySettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid privacy settings payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Firestore Admin SDK unavailable' }, { status: 503 });
  }

  const nowIso = new Date().toISOString();
  try {
    const batch = db.batch();
    const privacyRef = db.collection(COLLECTIONS.USER_PRIVACY_SETTINGS).doc(session.userId);
    batch.set(privacyRef, { ...parsed.data, userId: session.userId, updatedAt: nowIso }, { merge: true });

    if (typeof parsed.data.publicProfileEnabled === 'boolean' || parsed.data.timezone) {
      const profileRef = db
        .collection(COLLECTIONS.DEVELOPER_PROFILES)
        .doc(session.username.toLowerCase());
      const profileUpdate: Record<string, unknown> = { updatedAt: nowIso };
      if (typeof parsed.data.publicProfileEnabled === 'boolean') {
        profileUpdate.isPublic = parsed.data.publicProfileEnabled;
      }
      if (parsed.data.timezone) {
        profileUpdate.timezone = parsed.data.timezone;
      }
      batch.set(profileRef, profileUpdate, { merge: true });
    }

    const auditRef = db.collection(COLLECTIONS.AUDIT_LOGS).doc();
    batch.set(auditRef, {
      id: auditRef.id,
      userId: session.userId,
      action: 'privacy_settings_updated',
      target: session.username,
      createdAt: nowIso,
    });

    await batch.commit();
    const updatedSnap = await privacyRef.get();
    return NextResponse.json({ privacy: updatedSnap.data() });
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return NextResponse.json({ error: 'Firestore permissions required to update settings' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Failed to update privacy settings' }, { status: 500 });
  }
}
